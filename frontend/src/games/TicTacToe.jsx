import { useState, useEffect } from 'react';
import { RefreshCw, X, Circle, Trophy, Users, Cpu, LogOut } from 'lucide-react'; // Added Icons
import { socket } from '../services/socket'; // Import socket
import { useTheme } from '../context/ThemeContext';
import { cn } from '../utils/cn';

const WINNING_COMBINATIONS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Cols
    [0, 4, 8], [2, 4, 6]             // Diagonals
];

const TicTacToe = ({ onBack }) => {
    const { theme } = useTheme();
    const [board, setBoard] = useState(Array(9).fill(null));
    const [xIsNext, setXIsNext] = useState(true);
    const [winner, setWinner] = useState(null);
    const [winningLine, setWinningLine] = useState([]);

    // Online State
    const [mode, setMode] = useState('local'); // 'local', 'bot', 'online'
    const [roomId, setRoomId] = useState('');
    const [isJoined, setIsJoined] = useState(false);
    const [mySymbol, setMySymbol] = useState(null); // 'X' or 'O'
    const [statusText, setStatusText] = useState('');

    // --- Online Logic ---
    useEffect(() => {
        if (mode !== 'online') return;

        socket.connect();

        function onRoomJoined(data) {
            setMySymbol(data.color === 'w' ? 'X' : 'O'); // P1=X, P2=O
            setIsJoined(true);
            setBoard(Array(9).fill(null));
            setXIsNext(true);
            setStatusText(`Room: ${data.roomId}. You are ${data.color === 'w' ? 'X' : 'O'}`);
        }

        function onOpponentMove(data) {
            // data = { index, player }
            const newBoard = [...board];
            // Note: We need to use functional state update or ref if board is stale, 
            // but here we might rely on the closure if this effect re-runs. 
            // Better to use functional update in setBoard or rely on dependency [board]
            setBoard(prev => {
                const update = [...prev];
                update[data.index] = data.player; // 'X' or 'O'
                return update;
            });
            setXIsNext(prev => !prev);
        }

        function onResetGame() {
            setBoard(Array(9).fill(null));
            setXIsNext(true);
            setWinner(null);
            setWinningLine([]);
        }

        socket.on("room_joined", onRoomJoined);
        socket.on("tictactoe_opponent_move", onOpponentMove);
        socket.on("tictactoe_reset_game", onResetGame);

        return () => {
            socket.off("room_joined", onRoomJoined);
            socket.off("tictactoe_opponent_move", onOpponentMove);
            socket.off("tictactoe_reset_game", onResetGame);
        };
    }, [mode]); // Re-bind if mode changes

    // Check winner whenever board changes
    useEffect(() => {
        const result = checkWinner(board);
        if (result) {
            setWinner(result.winner);
            setWinningLine(result.line);
        } else if (!board.includes(null)) {
            setWinner('Draw');
        }
    }, [board]);

    const joinRoom = () => {
        if (!roomId.trim()) return;
        socket.emit("join_room", roomId);
    };

    const checkWinner = (squares) => {
        for (let i = 0; i < WINNING_COMBINATIONS.length; i++) {
            const [a, b, c] = WINNING_COMBINATIONS[i];
            if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
                return { winner: squares[a], line: WINNING_COMBINATIONS[i] };
            }
        }
        return null;
    };

    const handleClick = (i) => {
        if (winner || board[i]) return;

        // Online check
        if (mode === 'online') {
            if (!isJoined) return;
            if ((xIsNext && mySymbol !== 'X') || (!xIsNext && mySymbol !== 'O')) return; // Not my turn
        }

        const newBoard = [...board];
        newBoard[i] = xIsNext ? 'X' : 'O';
        setBoard(newBoard);
        setXIsNext(!xIsNext);

        if (mode === 'online') {
            socket.emit("tictactoe_move", {
                roomId,
                index: i,
                player: mySymbol
            });
        }
    };

    const resetGame = () => {
        setBoard(Array(9).fill(null));
        setXIsNext(true);
        setWinner(null);
        setWinningLine([]);
        if (mode === 'online' && isJoined) {
            socket.emit("tictactoe_reset", { roomId });
        }
    };

    const renderSquare = (i) => {
        const isWinningSquare = winningLine.includes(i);
        const value = board[i];

        return (
            <button
                onClick={() => handleClick(i)}
                disabled={!!value || !!winner}
                className={cn(
                    "h-24 w-24 sm:h-32 sm:w-32 text-4xl sm:text-6xl flex items-center justify-center transition-all duration-300",
                    theme === 'cyber'
                        ? "bg-gray-800/50 border border-cyan-500/20 hover:bg-gray-700/50 hover:border-cyan-500/50 text-cyan-400"
                        : "bg-white border-4 border-black hover:bg-gray-100 text-black font-['Bangers']",
                    isWinningSquare && theme === 'cyber' && "bg-cyan-500/20 shadow-[0_0_20px_rgba(34,211,238,0.4)] border-cyan-400",
                    isWinningSquare && theme === 'manga' && "bg-black text-white",
                    value === 'X' && theme === 'cyber' && "text-cyan-400 drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]",
                    value === 'O' && theme === 'cyber' && "text-pink-500 drop-shadow-[0_0_10px_rgba(236,72,153,0.8)]",
                    value === 'X' && theme === 'manga' && "text-black",
                    value === 'O' && theme === 'manga' && "text-red-600"
                )}
            >
                {value === 'X' && <X size={theme === 'cyber' ? 48 : 64} strokeWidth={theme === 'manga' ? 4 : 2} />}
                {value === 'O' && <Circle size={theme === 'cyber' ? 40 : 56} strokeWidth={theme === 'manga' ? 4 : 2} />}
            </button>
        );
    };

    return (
        <div className="flex flex-col items-center justify-center w-full max-w-2xl mx-auto p-4">
            {/* Header & Controls */}
            <div className="flex flex-col w-full mb-6 gap-4">
                <div className="flex items-center justify-between">
                    <button
                        onClick={onBack}
                        className={cn(
                            "px-4 py-2 font-bold transition-all rounded-lg",
                            theme === 'cyber' ? "hover:bg-gray-800 text-cyan-400" : "hover:bg-gray-200 text-black"
                        )}
                    >
                        ← Back
                    </button>
                    <div className={cn(
                        "text-3xl font-bold uppercase tracking-wider",
                        theme === 'cyber' ? "text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500" : "font-['Bangers']"
                    )}>
                        Tic-Tac-Toe
                    </div>
                    <button
                        onClick={resetGame}
                        className={cn(
                            "p-2 rounded-full transition-all",
                            theme === 'cyber' ? "hover:bg-gray-800 text-cyan-400" : "hover:bg-gray-200 text-black border-2 border-black"
                        )}
                    >
                        <RefreshCw size={24} />
                    </button>
                </div>

                {/* Mode Select */}
                <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto w-full">
                    <button
                        onClick={() => { setMode('local'); setIsJoined(false); resetGame(); }}
                        className={cn(
                            "flex items-center justify-center gap-2 py-2 rounded-lg font-bold transition-all",
                            mode === 'local'
                                ? (theme === 'cyber' ? "bg-cyan-500 text-black" : "bg-black text-white")
                                : (theme === 'cyber' ? "bg-gray-800 text-gray-400" : "bg-gray-200 text-gray-500")
                        )}
                    >
                        <Users size={18} /> Local (2P)
                    </button>
                    <button
                        onClick={() => { setMode('online'); resetGame(); }}
                        className={cn(
                            "flex items-center justify-center gap-2 py-2 rounded-lg font-bold transition-all",
                            mode === 'online'
                                ? (theme === 'cyber' ? "bg-green-500 text-black" : "bg-black text-white")
                                : (theme === 'cyber' ? "bg-gray-800 text-gray-400" : "bg-gray-200 text-gray-500")
                        )}
                    >
                        <Users size={18} /> Online
                    </button>
                </div>

                {/* Online Room Input */}
                {mode === 'online' && !isJoined && (
                    <div className="flex gap-2 max-w-sm mx-auto w-full animate-in slide-in-from-top-2">
                        <input
                            type="text"
                            placeholder="Enter Room ID"
                            className="flex-1 px-3 py-2 rounded bg-gray-700 text-white border border-gray-600 focus:outline-none focus:border-cyan-500"
                            value={roomId}
                            onChange={(e) => setRoomId(e.target.value)}
                        />
                        <button
                            onClick={joinRoom}
                            className="px-4 py-2 bg-green-600 hover:bg-green-500 text-white font-bold rounded transition-colors"
                        >
                            Join
                        </button>
                    </div>
                )}
                {mode === 'online' && isJoined && (
                    <div className="text-center text-sm font-bold opacity-80 animate-in fade-in">
                        {statusText} <br />
                        <button onClick={() => window.location.reload()} className="underline text-xs opacity-50 hover:opacity-100">Leave</button>
                    </div>
                )}
            </div>

            {/* Status */}
            <div className={cn(
                "mb-8 text-xl font-bold py-3 px-8 rounded-full transition-all",
                theme === 'cyber'
                    ? "bg-gray-900 border border-cyan-500/30 text-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.1)]"
                    : "bg-white border-4 border-black text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] uppercase"
            )}>
                {winner ? (
                    <span className="flex items-center gap-2">
                        {winner === 'Draw' ? "It's a Draw!" : (
                            <>
                                <Trophy size={24} className="text-yellow-500" />
                                Winner: {winner}
                            </>
                        )}
                    </span>
                ) : (
                    <span>Next Player: {xIsNext ? (theme === 'manga' ? 'X (Hero)' : 'X') : (theme === 'manga' ? 'O (Villain)' : 'O')}</span>
                )}
            </div>

            {/* Board */}
            <div className={cn(
                "grid grid-cols-3 gap-2 sm:gap-4 p-4 rounded-xl",
                theme === 'cyber' ? "bg-gray-900 border border-gray-800 shadow-2xl" : "bg-white border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]"
            )}>
                {Array(9).fill(null).map((_, i) => (
                    <div key={i}>{renderSquare(i)}</div>
                ))}
            </div>
        </div>
    );
};

export default TicTacToe;
