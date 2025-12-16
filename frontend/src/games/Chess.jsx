import { useState, useEffect, useMemo, useCallback } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { socket } from '../services/socket';
import { useTheme } from '../context/ThemeContext';
import { ArrowLeft, RefreshCw, Cpu, Users, Settings, Trophy } from 'lucide-react';
import { cn } from '../utils/cn';

const ChessGame = ({ onBack }) => {
    const { theme } = useTheme();
    const [game, setGame] = useState(() => new Chess());
    const [moveFrom, setMoveFrom] = useState(null);
    const [rightClickedSquares, setRightClickedSquares] = useState({});
    const [optionSquares, setOptionSquares] = useState({});
    const [mode, setMode] = useState('bot'); // 'bot', 'pvp', 'online'
    const [difficulty, setDifficulty] = useState('medium'); // 'easy', 'medium', 'hard'

    // Online State
    const [roomId, setRoomId] = useState('');
    const [isJoined, setIsJoined] = useState(false);
    const [playerColor, setPlayerColor] = useState(null); // 'w' or 'b'

    const [status, setStatus] = useState('');


    // --- Online Logic ---

    useEffect(() => {
        socket.connect();

        function onRoomJoined(data) {
            setPlayerColor(data.color);
            setIsJoined(true);
            setGame(new Chess()); // Reset board
            setStatus(`Joined Room: ${data.roomId}. You are ${data.color === 'w' ? 'White' : 'Black'}. Waiting for opponent...`);
        }

        function onGameStart(data) {
            setStatus("Game Started! White to move.");
        }

        function onOpponentMove(data) {
            const gameCopy = new Chess(game.fen());
            try {
                gameCopy.move(data.move);
                setGame(gameCopy);
            } catch (e) {
                console.error("Invalid opponent move", e);
            }
        }

        function onRoomError(msg) {
            setStatus(`Error: ${msg}`);
            setIsJoined(false);
        }

        socket.on("room_joined", onRoomJoined);
        socket.on("game_start", onGameStart);
        socket.on("opponent_move", onOpponentMove);
        socket.on("room_error", onRoomError);

        return () => {
            socket.off("room_joined", onRoomJoined);
            socket.off("game_start", onGameStart);
            socket.off("opponent_move", onOpponentMove);
            socket.off("room_error", onRoomError);
        };
    }, [game]);

    const joinRoom = () => {
        if (!roomId.trim()) return;
        socket.emit("join_room", roomId);
    };

    // --- AI Logic --- 

    // Easy: Random moves
    const makeRandomMove = useCallback((gameCopy) => {
        try {
            const possibleMoves = gameCopy.moves();
            if (gameCopy.isGameOver() || gameCopy.isDraw() || possibleMoves.length === 0) return;
            const randomIndex = Math.floor(Math.random() * possibleMoves.length);
            gameCopy.move(possibleMoves[randomIndex]);
            setGame(new Chess(gameCopy.fen()));
        } catch (error) {
            console.error("Bot Error (Easy):", error);
            setStatus("Bot malfunctioned. Try refreshing.");
        }
    }, []);

    // Medium: Greedy capture or random
    const makeMediumMove = useCallback((gameCopy) => {
        try {
            const possibleMoves = gameCopy.moves({ verbose: true });
            if (gameCopy.isGameOver() || gameCopy.isDraw() || possibleMoves.length === 0) return;

            // Try to capture
            const captureMove = possibleMoves.find(move => (move.flags.includes('c') || move.flags.includes('e')) && move.captured);

            if (captureMove) {
                gameCopy.move(captureMove.san);
            } else {
                const randomIndex = Math.floor(Math.random() * possibleMoves.length);
                gameCopy.move(possibleMoves[randomIndex].san); // Use .san
            }
            setGame(new Chess(gameCopy.fen()));
        } catch (error) {
            console.error("Bot Error (Medium):", error);
            makeRandomMove(gameCopy); // Fallback
        }
    }, [makeRandomMove]);

    // Hard: Simplified Minimax (Depth 2 for performance)
    const evaluateBoard = (gameObj) => {
        const pieceValues = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
        let totalEvaluation = 0;
        const board = gameObj.board();

        board.forEach(row => {
            row.forEach(piece => {
                if (piece) {
                    const value = pieceValues[piece.type];
                    totalEvaluation += piece.color === 'w' ? value : -value;
                }
            });
        });
        return totalEvaluation;
    };

    const minimax = (gameObj, depth, alpha, beta, isMaximizingPlayer) => {
        if (depth === 0 || gameObj.isGameOver()) {
            return evaluateBoard(gameObj);
        }

        const moves = gameObj.moves();

        if (isMaximizingPlayer) {
            let maxEval = -Infinity;
            for (const move of moves) {
                gameObj.move(move);
                const evalVal = minimax(gameObj, depth - 1, alpha, beta, false);
                gameObj.undo();
                maxEval = Math.max(maxEval, evalVal);
                alpha = Math.max(alpha, evalVal);
                if (beta <= alpha) break;
            }
            return maxEval;
        } else {
            let minEval = Infinity;
            for (const move of moves) {
                gameObj.move(move);
                const evalVal = minimax(gameObj, depth - 1, alpha, beta, true);
                gameObj.undo();
                minEval = Math.min(minEval, evalVal);
                beta = Math.min(beta, evalVal);
                if (beta <= alpha) break;
            }
            return minEval;
        }
    };

    const makeHardMove = useCallback((gameCopy) => {
        try {
            const possibleMoves = gameCopy.moves();
            if (gameCopy.isGameOver() || gameCopy.isDraw() || possibleMoves.length === 0) return;

            let bestMove = null;
            let bestValue = Infinity; // Bot is Black, wants to MINIMIZE score

            // Shuffle to add variety
            possibleMoves.sort(() => Math.random() - 0.5);

            for (const move of possibleMoves) {
                gameCopy.move(move);
                // After Bot(Black) moves, it's White's turn. White wants to Maximize.
                const boardValue = minimax(gameCopy, 2, -Infinity, Infinity, true);
                gameCopy.undo();

                if (boardValue < bestValue) { // Minimax logic for Black
                    bestValue = boardValue;
                    bestMove = move;
                }
            }

            // Fallback if no best move found (shouldn't happen)
            if (!bestMove) {
                const randomIndex = Math.floor(Math.random() * possibleMoves.length);
                bestMove = possibleMoves[randomIndex];
            }

            gameCopy.move(bestMove);
            setGame(new Chess(gameCopy.fen()));
        } catch (error) {
            console.error("Bot Error (Hard):", error);
            makeRandomMove(gameCopy); // Fallback
        }
    }, [makeRandomMove]);


    // --- Game Handlers ---

    const makeAMove = (move) => {
        const gameCopy = new Chess(game.fen());
        try {
            const result = gameCopy.move(move);
            setGame(gameCopy);
            return result;
        } catch (e) {
            return null;
        }
    };

    const onDrop = (sourceSquare, targetSquare) => {
        // AI Mode Check
        if (mode === 'bot' && game.turn() !== 'w') return false;

        // Online Mode Check
        if (mode === 'online') {
            if (!isJoined) return false;
            // Prevent moving if not my turn or not my color
            if (game.turn() !== playerColor) return false;
        }

        const move = makeAMove({
            from: sourceSquare,
            to: targetSquare,
            promotion: 'q',
        });

        if (move === null) return false;

        // Emit move if online
        if (mode === 'online') {
            socket.emit("chess_move", {
                roomId,
                move: move, // Contains .from, .to, .promotion, .san, etc
                fen: game.fen()
            });
        }

        return true;
    };

    // Trigger AI response
    useEffect(() => {
        if (mode === 'bot' && game.turn() === 'b' && !game.isGameOver()) {
            const timeout = setTimeout(() => {
                const gameCopy = new Chess(game.fen());
                if (difficulty === 'easy') makeRandomMove(gameCopy);
                else if (difficulty === 'medium') makeMediumMove(gameCopy);
                else makeHardMove(gameCopy);
            }, 300); // Small delay for realism
            return () => clearTimeout(timeout);
        }
    }, [game, mode, difficulty, makeRandomMove, makeMediumMove, makeHardMove]);

    // Status Check
    useEffect(() => {
        if (game.isCheckmate()) {
            setStatus(`Checkmate! ${game.turn() === 'w' ? 'Black' : 'White'} wins!`);
        } else if (game.isDraw()) {
            setStatus('Draw!');
        } else if (game.isCheck()) {
            setStatus(`${game.turn() === 'w' ? 'White' : 'Black'} is in check!`);
        } else {
            setStatus(`${game.turn() === 'w' ? "White's" : "Black's"} turn`);
        }
    }, [game]);

    // Square Styling
    const getMoveOptions = (square) => {
        const moves = game.moves({
            square,
            verbose: true,
        });
        if (moves.length === 0) {
            setOptionSquares({});
            return false;
        }

        const newSquares = {};
        moves.map((move) => {
            newSquares[move.to] = {
                background:
                    game.get(move.to) && game.get(move.to).color !== game.get(square).color
                        ? 'radial-gradient(circle, rgba(255,0,0,.5) 25%, transparent 25%)'
                        : 'radial-gradient(circle, rgba(0,0,0,.5) 25%, transparent 25%)',
                borderRadius: '50%',
            };
            return move;
        });
        newSquares[square] = {
            background: 'rgba(255, 255, 0, 0.4)',
        };
        setOptionSquares(newSquares);
        return true;
    };

    const resetGame = () => {
        setGame(new Chess());
        setOptionSquares({});
    };

    return (
        <div className={cn(
            "w-full max-w-4xl mx-auto p-4 md:p-8 animate-in fade-in zoom-in-95 duration-300",
            theme === 'cyber' ? "text-cyan-400" : "text-black"
        )}>
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                <button
                    onClick={onBack}
                    className={cn(
                        "flex items-center gap-2 px-4 py-2 font-bold transition-all",
                        theme === 'cyber'
                            ? "bg-gray-800 text-cyan-400 rounded-lg hover:bg-gray-700"
                            : "bg-black text-white border-2 border-black hover:bg-white hover:text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-[2px] active:shadow-none"
                    )}
                >
                    <ArrowLeft size={20} /> Back
                </button>

                <h2 className={cn(
                    "text-3xl font-bold",
                    theme === 'cyber' ? "text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500" : "font-['Bangers'] tracking-wider uppercase text-4xl"
                )}>
                    Chess
                </h2>

                <div className={cn(
                    "px-4 py-2 font-bold text-center min-w-[200px]",
                    theme === 'cyber'
                        ? "bg-gray-800/50 rounded-lg border border-cyan-500/30"
                        : "bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                )}>
                    {status}
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-8 items-start">

                {/* Board Container */}
                <div className={cn(
                    "w-full lg:w-2/3 aspect-square max-w-[600px] mx-auto p-4 transition-all duration-300",
                    theme === 'cyber'
                        ? "bg-gray-900 rounded-xl border border-gray-800 shadow-[0_0_40px_rgba(6,182,212,0.1)]"
                        : "bg-white border-4 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]"
                )}>
                    <Chessboard
                        id="BasicBoard"
                        position={game.fen()}
                        onPieceDrop={onDrop}
                        onSquareClick={(square) => getMoveOptions(square)}
                        onSquareRightClick={(square) =>
                            setRightClickedSquares({
                                ...rightClickedSquares,
                                [square]:
                                    rightClickedSquares[square] &&
                                        rightClickedSquares[square].backgroundColor === 'red'
                                        ? undefined
                                        : { backgroundColor: 'red' },
                            })
                        }
                        customBoardStyle={{
                            borderRadius: '4px',
                            boxShadow: '0 2px 10px rgba(0, 0, 0, 0.5)',
                        }}
                        customDarkSquareStyle={{ backgroundColor: theme === 'cyber' ? '#1e293b' : '#334155' }}
                        customLightSquareStyle={{ backgroundColor: theme === 'cyber' ? '#475569' : '#f1f5f9' }}
                        customSquareStyles={{
                            ...optionSquares,
                            ...rightClickedSquares,
                        }}
                    />
                </div>

                {/* Controls */}
                <div className={cn(
                    "w-full lg:w-1/3 flex flex-col gap-6 p-6 transition-all",
                    theme === 'cyber'
                        ? "bg-gray-900/50 rounded-xl border border-gray-800"
                        : "bg-white border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]"
                )}>
                    {/* Game Mode */}
                    <div className="space-y-3">
                        <label className="flex items-center gap-2 font-bold text-sm uppercase tracking-wider opacity-70">
                            <Settings size={16} /> Game Mode
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                            <button
                                onClick={() => setMode('bot')}
                                className={cn(
                                    "py-3 px-2 rounded-lg font-bold transition-all flex flex-col md:flex-row items-center justify-center gap-1 md:gap-2 text-xs md:text-sm",
                                    mode === 'bot'
                                        ? (theme === 'cyber' ? "bg-cyan-500 text-black" : "bg-black text-white")
                                        : (theme === 'cyber' ? "bg-gray-800 text-gray-400 hover:bg-gray-700" : "bg-gray-100 text-gray-500 hover:bg-gray-200")
                                )}
                            >
                                <Cpu size={16} /> Vs Bot
                            </button>
                            <button
                                onClick={() => setMode('pvp')}
                                className={cn(
                                    "py-3 px-2 rounded-lg font-bold transition-all flex flex-col md:flex-row items-center justify-center gap-1 md:gap-2 text-xs md:text-sm",
                                    mode === 'pvp'
                                        ? (theme === 'cyber' ? "bg-purple-500 text-white" : "bg-black text-white")
                                        : (theme === 'cyber' ? "bg-gray-800 text-gray-400 hover:bg-gray-700" : "bg-gray-100 text-gray-500 hover:bg-gray-200")
                                )}
                            >
                                <Users size={16} /> 2 Players
                            </button>
                            <button
                                onClick={() => setMode('online')}
                                className={cn(
                                    "py-3 px-2 rounded-lg font-bold transition-all flex flex-col md:flex-row items-center justify-center gap-1 md:gap-2 text-xs md:text-sm",
                                    mode === 'online'
                                        ? (theme === 'cyber' ? "bg-green-500 text-black" : "bg-black text-white")
                                        : (theme === 'cyber' ? "bg-gray-800 text-gray-400 hover:bg-gray-700" : "bg-gray-100 text-gray-500 hover:bg-gray-200")
                                )}
                            >
                                <Users size={16} /> Online
                            </button>
                        </div>
                    </div>

                    {/* Difficulty (Only show in Bot mode) */}
                    {mode === 'bot' && (
                        <div className="space-y-3 animate-in slide-in-from-top-4 duration-300">
                            <label className="flex items-center gap-2 font-bold text-sm uppercase tracking-wider opacity-70">
                                <Trophy size={16} /> Difficulty
                            </label>
                            <div className="grid grid-cols-3 gap-2">
                                {['easy', 'medium', 'hard'].map((level) => (
                                    <button
                                        key={level}
                                        onClick={() => setDifficulty(level)}
                                        className={cn(
                                            "py-2 px-1 rounded-lg font-bold text-xs uppercase transition-all",
                                            difficulty === level
                                                ? (theme === 'cyber' ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500" : "bg-black text-white")
                                                : (theme === 'cyber' ? "bg-gray-800 text-gray-500 hover:bg-gray-700" : "bg-gray-100 text-gray-400 hover:bg-gray-200")
                                        )}
                                    >
                                        {level}
                                    </button>
                                ))}
                            </div>
                            <p className="text-xs text-center opacity-60 min-h-[1.5em]">
                                {difficulty === 'easy' && "Bot plays random moves. Good for beginners."}
                                {difficulty === 'medium' && "Bot tries to capture pieces."}
                                {difficulty === 'hard' && "Bot thinks 2 steps ahead. Good luck!"}
                            </p>
                        </div>
                    )}

                    {/* Online Room Management */}
                    {mode === 'online' && (
                        <div className="space-y-3 animate-in slide-in-from-top-4 duration-300">
                            <label className="flex items-center gap-2 font-bold text-sm uppercase tracking-wider opacity-70">
                                <Users size={16} /> Room
                            </label>

                            {!isJoined ? (
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        placeholder="Enter Room ID"
                                        className="flex-1 px-3 py-2 rounded bg-gray-700 text-white border border-gray-600 focus:outline-none focus:border-cyan-500"
                                        value={roomId}
                                        onChange={(e) => setRoomId(e.target.value)}
                                    />
                                    <button
                                        onClick={joinRoom}
                                        className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded transition-colors"
                                    >
                                        Join
                                    </button>
                                </div>
                            ) : (
                                <div className="p-3 bg-green-500/20 text-green-400 border border-green-500/50 rounded flex flex-col items-center">
                                    <div className="font-bold">Room: {roomId}</div>
                                    <div className="text-sm">You are playing as {playerColor === 'w' ? 'White' : 'Black'}</div>
                                    <button
                                        onClick={() => window.location.reload()} // Simple way to leave/reset
                                        className="mt-2 text-xs underline opacity-80 hover:opacity-100"
                                    >
                                        Leave Room
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="h-px bg-current opacity-10 my-2" />

                    {/* Actions */}
                    <button
                        onClick={resetGame}
                        className={cn(
                            "w-full py-4 font-bold text-lg flex items-center justify-center gap-2 transition-all",
                            theme === 'cyber'
                                ? "rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 text-white hover:from-cyan-500 hover:to-blue-500 shadow-lg shadow-cyan-500/20"
                                : "bg-yellow-400 text-black border-2 border-black hover:bg-yellow-300 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-[2px] active:shadow-none"
                        )}
                    >
                        <RefreshCw size={24} /> New Game
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ChessGame;
