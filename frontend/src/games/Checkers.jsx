import { useState, useEffect } from 'react';
import { RefreshCw, Trophy, Crown, Users } from 'lucide-react';
import { socket } from '../services/socket';
import { useTheme } from '../context/ThemeContext';
import { cn } from '../utils/cn';

const BOARD_SIZE = 8;
const PLAYER_ONE = 'r'; // Red (or Cyber Cyan) - HOST
const PLAYER_TWO = 'b'; // Black (or Cyber Pink) - JOINER

const Checkers = ({ onBack }) => {
    const { theme } = useTheme();
    const [board, setBoard] = useState([]);
    const [turn, setTurn] = useState(PLAYER_ONE);
    const [selected, setSelected] = useState(null);
    const [validMoves, setValidMoves] = useState([]);
    const [score, setScore] = useState({ [PLAYER_ONE]: 0, [PLAYER_TWO]: 0 });
    const [winner, setWinner] = useState(null);
    const [gameMode, setGameMode] = useState(null); // 'bot', '2p', 'online'
    const [isBotThinking, setIsBotThinking] = useState(false);

    // Online State
    const [roomId, setRoomId] = useState('');
    const [isJoined, setIsJoined] = useState(false);
    const [myColor, setMyColor] = useState(null); // 'r' or 'b'
    const [statusText, setStatusText] = useState('');

    // Initialize Board
    useEffect(() => {
        // Wait for mode selection
    }, []);

    // --- Online Logic ---
    useEffect(() => {
        if (gameMode !== 'online') return;
        socket.connect();

        function onRoomJoined(data) {
            // Host ('w') gets PLAYER_ONE ('r'), Joiner ('b') gets PLAYER_TWO ('b')
            const assignedColor = data.color === 'w' ? PLAYER_ONE : PLAYER_TWO;
            setMyColor(assignedColor);
            setIsJoined(true);
            resetGame(assignedColor); // Start game with correct orientation if needed (not implemented yet)
            setStatusText(`Room: ${data.roomId}. You are ${assignedColor === PLAYER_ONE ? 'Player 1' : 'Player 2'}.`);
        }

        function onOpponentMove(data) {
            // data = { move, from }
            executeMove(data.move, data.from, true); // true = skip emit
        }

        // Listeners for errors/leaves etc can be added here

        socket.on("room_joined", onRoomJoined);
        socket.on("checkers_opponent_move", onOpponentMove);

        return () => {
            socket.off("room_joined", onRoomJoined);
            socket.off("checkers_opponent_move", onOpponentMove);
        }
    }, [gameMode]);

    const joinRoom = () => {
        if (!roomId.trim()) return;
        socket.emit("join_room", roomId);
    };

    const resetGame = (overrideColor) => {
        const newBoard = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));
        for (let row = 0; row < BOARD_SIZE; row++) {
            for (let col = 0; col < BOARD_SIZE; col++) {
                if ((row + col) % 2 === 1) {
                    if (row < 2) newBoard[row][col] = { player: PLAYER_TWO, isKing: false }; // 2 Rows for P2
                    if (row > 5) newBoard[row][col] = { player: PLAYER_ONE, isKing: false }; // 2 Rows for P1
                }
            }
        }
        setBoard(newBoard);
        setTurn(PLAYER_ONE);
        setScore({ [PLAYER_ONE]: 0, [PLAYER_TWO]: 0 });
        setWinner(null);
        setSelected(null);
        setValidMoves([]);
        setIsBotThinking(false);
    };

    // Bot Logic
    useEffect(() => {
        if (gameMode === 'bot' && turn === PLAYER_TWO && !winner && !isBotThinking) {
            setIsBotThinking(true);
            setTimeout(makeBotMove, 1000); // Delay for realism
        }
    }, [turn, gameMode, winner, isBotThinking]);

    const makeBotMove = () => {
        // Collect all valid moves for Bot (P2)
        let allMoves = [];
        for (let r = 0; r < BOARD_SIZE; r++) {
            for (let c = 0; c < BOARD_SIZE; c++) {
                const piece = board[r][c];
                if (piece && piece.player === PLAYER_TWO) {
                    const moves = getValidMoves(r, c, piece, board);
                    moves.forEach(m => {
                        allMoves.push({ ...m, fromRow: r, fromCol: c });
                    });
                }
            }
        }

        if (allMoves.length === 0) {
            setWinner(PLAYER_ONE); // Bot cannot move
            setIsBotThinking(false);
            return;
        }

        // Prioritize Captures
        const captures = allMoves.filter(m => m.type === 'capture');
        const move = captures.length > 0
            ? captures[Math.floor(Math.random() * captures.length)]
            : allMoves[Math.floor(Math.random() * allMoves.length)];

        executeMove(move, { row: move.fromRow, col: move.fromCol });
        setIsBotThinking(false);
    };

    const getValidMoves = (row, col, piece, currentBoard) => {
        const moves = [];
        const directions = piece.isKing ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] : (piece.player === PLAYER_ONE ? [[-1, -1], [-1, 1]] : [[1, -1], [1, 1]]);

        directions.forEach(([dRow, dCol]) => {
            const newRow = row + dRow;
            const newCol = col + dCol;

            if (isValidPos(newRow, newCol)) {
                // Regular Move
                if (!currentBoard[newRow][newCol]) {
                    moves.push({ row: newRow, col: newCol, type: 'move' });
                }
                // Capture Move
                else if (currentBoard[newRow][newCol].player !== piece.player) {
                    const jumpRow = newRow + dRow;
                    const jumpCol = newCol + dCol;
                    if (isValidPos(jumpRow, jumpCol) && !currentBoard[jumpRow][jumpCol]) {
                        moves.push({ row: jumpRow, col: jumpCol, type: 'capture', capturedRow: newRow, capturedCol: newCol });
                    }
                }
            }
        });
        return moves;
    };

    const isValidPos = (row, col) => row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;

    const handleSquareClick = (row, col) => {
        if (winner) return;
        if (gameMode === 'bot' && turn === PLAYER_TWO) return;

        // Online Check
        if (gameMode === 'online') {
            if (!isJoined) return;
            if (turn !== myColor) return; // Not my turn
        }

        // If clicking a valid move for selected piece
        const move = validMoves.find(m => m.row === row && m.col === col);
        if (move) {
            executeMove(move, selected);
            return;
        }

        // Select piece (Only my own)
        const piece = board[row][col];
        if (piece && piece.player === turn) {
            // Online: Check ownership
            if (gameMode === 'online' && piece.player !== myColor) return;

            setSelected({ row, col });
            setValidMoves(getValidMoves(row, col, piece, board));
        } else {
            setSelected(null);
            setValidMoves([]);
        }
    };

    const executeMove = (move, from, isRemote = false) => {
        const newBoard = normalizeBoard(board); // Deep copy
        const piece = newBoard[from.row][from.col];

        // Move piece
        newBoard[from.row][from.col] = null;
        newBoard[move.row][move.col] = piece;

        // Handle Capture
        if (move.type === 'capture') {
            newBoard[move.capturedRow][move.capturedCol] = null;
            setScore(prev => ({ ...prev, [turn]: prev[turn] + 1 }));
        }

        // King Promotion
        if ((piece.player === PLAYER_ONE && move.row === 0) || (piece.player === PLAYER_TWO && move.row === BOARD_SIZE - 1)) {
            piece.isKing = true;
        }

        setBoard(newBoard);

        // Win Check
        if (score[turn] + (move.type === 'capture' ? 1 : 0) >= 8) { // 8 pieces total now
            setWinner(turn);
        }

        if (!winner) setTurn(turn === PLAYER_ONE ? PLAYER_TWO : PLAYER_ONE);
        setSelected(null);
        setValidMoves([]);

        // Emit if local online move
        if (gameMode === 'online' && !isRemote) {
            socket.emit("checkers_move", {
                roomId,
                move,
                from
            });
        }
    };

    // Helper to deep copy board
    const normalizeBoard = (b) => b.map(row => row.map(cell => cell ? { ...cell } : null));

    return (
        <div className="flex flex-col items-center justify-center w-full max-w-2xl mx-auto p-4">
            {/* Header */}
            <div className="flex items-center justify-between w-full mb-8">
                <button
                    onClick={onBack}
                    className={cn(
                        "px-4 py-2 font-bold transition-all",
                        theme === 'cyber' ? "text-cyan-400 hover:text-white" : "text-white hover:underline"
                    )}
                >
                    ← Back
                </button>
                <div className={cn(
                    "text-2xl font-bold uppercase",
                    theme === 'cyber' ? "text-white tracking-widest" : "text-white font-black italic tracking-wider transform -skew-x-6 border-b-4 border-[#D8000C]"
                )}>
                    Checkers
                </div>
                <button
                    onClick={() => setGameMode(null)}
                    className={cn(
                        "p-2 rounded-full transition-all",
                        theme === 'cyber' ? "hover:bg-gray-800 text-cyan-400" : "hover:bg-gray-800 text-white border border-white hover:border-[#D8000C]"
                    )}
                >
                    <RefreshCw size={24} />
                </button>
            </div>

            {/* Menu (Mode Selection) */}
            {(!gameMode || (gameMode === 'online' && !isJoined)) && (
                <div className="absolute z-20 inset-0 flex items-center justify-center bg-black/80 backdrop-blur-sm">
                    <div className={cn(
                        "p-8 rounded-xl max-w-md w-full text-center space-y-6 animate-in zoom-in",
                        theme === 'cyber'
                            ? "bg-slate-900 border border-cyan-500 shadow-[0_0_50px_rgba(34,211,238,0.2)]"
                            : "bg-[#1a1a1a] border border-[#D8000C] shadow-[8px_8px_0px_#D8000C] text-white"
                    )}>
                        <h2 className={cn(
                            "text-3xl font-bold uppercase",
                            theme === 'cyber' ? "text-white tracking-widest font-sans" : "text-white italic transform -skew-x-6 tracking-widest text-4xl"
                        )}>
                            Select Mode
                        </h2>
                        <div className="grid grid-cols-1 gap-4">
                            {!isJoined ? (
                                <>
                                    <button
                                        onClick={() => { setGameMode('bot'); resetGame(); }}
                                        className={cn(
                                            "p-6 border-2 transition-all flex items-center justify-center gap-4 text-xl font-bold",
                                            theme === 'cyber'
                                                ? "border-cyan-500 text-cyan-400 hover:bg-cyan-500 hover:text-slate-900 hover:shadow-[0_0_20px_rgba(34,211,238,0.5)] rounded-lg"
                                                : "border-[#D8000C] text-white hover:bg-[#D8000C] hover:text-white transform -skew-x-6 shadow-[4px_4px_0px_white]"
                                        )}
                                    >
                                        VS Bot
                                    </button>
                                    <button
                                        onClick={() => { setGameMode('2p'); resetGame(); }}
                                        className={cn(
                                            "p-6 border-2 transition-all flex items-center justify-center gap-4 text-xl font-bold",
                                            theme === 'cyber'
                                                ? "border-pink-500 text-pink-400 hover:bg-pink-500 hover:text-slate-900 hover:shadow-[0_0_20px_rgba(236,72,153,0.5)] rounded-lg"
                                                : "border-[#D8000C] text-white hover:bg-[#D8000C] hover:text-white transform -skew-x-6 shadow-[4px_4px_0px_white]"
                                        )}
                                    >
                                        2 Players
                                    </button>

                                    {/* Online Mode Section */}
                                    <div className="pt-4 border-t border-gray-700">
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                placeholder="Room ID"
                                                className="flex-1 px-4 py-3 rounded bg-gray-800 text-white border border-gray-600 outline-none focus:border-cyan-500"
                                                value={roomId}
                                                onChange={(e) => setRoomId(e.target.value)}
                                            />
                                            <button
                                                onClick={() => { setGameMode('online'); joinRoom(); }}
                                                className="px-6 py-3 bg-green-600 hover:bg-green-500 text-white font-bold rounded"
                                            >
                                                Join Online
                                            </button>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className="text-center text-green-400 animate-in fade-in">
                                    <div className="text-xl font-bold mb-2">Connected!</div>
                                    <div>{statusText}</div>
                                    <button onClick={() => window.location.reload()} className="mt-4 underline text-sm">Cancel</button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Status Bar */}
            <div className="flex justify-between w-full max-w-[400px] mb-4 font-bold text-lg">
                <div className={cn(
                    "flex items-center gap-2",
                    theme === 'cyber' ? (turn === PLAYER_TWO ? "text-pink-500" : "text-gray-600") : (turn === PLAYER_TWO ? "text-[#D8000C] underline decoration-white" : "text-gray-400")
                )}>
                    {gameMode === 'bot' ? 'Bot' : 'Player 2'} {isBotThinking && <span className="animate-pulse">...</span>}
                </div>
                <div className={cn(theme === 'cyber' ? (turn === PLAYER_ONE ? "text-cyan-500" : "text-gray-600") : (turn === PLAYER_ONE ? "text-[#D8000C] underline decoration-white" : "text-gray-400"))}>
                    Player 1
                </div>
            </div>

            {/* Board */}
            <div
                className={cn(
                    "relative aspect-square w-full max-w-[500px] grid grid-cols-8 grid-rows-8 border-4 border-opacity-50",
                    theme === 'cyber'
                        ? "border-cyan-500/50 shadow-[0_0_30px_rgba(34,211,238,0.2)] bg-gray-900"
                        : "border-[#D8000C] shadow-[8px_8px_0px_#D8000C] bg-white"
                )}
            >
                {/* Win Overlay */}
                {winner && (
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm text-center">
                        <h2 className={cn(
                            "text-4xl font-bold mb-4",
                            theme === 'cyber' ? "text-white" : "text-white font-['Bangers'] tracking-wide uppercase"
                        )}>
                            {winner === PLAYER_ONE ? "Player 1 Wins!" : (gameMode === 'bot' ? "Bot Wins!" : "Player 2 Wins!")}
                        </h2>
                        <button onClick={() => setGameMode(null)} className="px-6 py-2 bg-white text-black font-bold rounded-full">Menu</button>
                    </div>
                )}

                {board.map((row, rIndex) => (
                    row.map((piece, cIndex) => {
                        const isDark = (rIndex + cIndex) % 2 === 1;
                        const isSelected = selected?.row === rIndex && selected?.col === cIndex;
                        const isValidMove = validMoves.some(m => m.row === rIndex && m.col === cIndex);
                        const isLastMoveScale = false; // Could track last move for effect

                        return (
                            <div
                                key={`${rIndex}-${cIndex}`}
                                onClick={() => handleSquareClick(rIndex, cIndex)}
                                className={cn(
                                    "w-full h-full flex items-center justify-center relative",
                                    isDark
                                        ? (theme === 'cyber' ? "bg-gray-800" : "bg-[#222]")
                                        : (theme === 'cyber' ? "bg-gray-900" : "bg-[#e5e5e5]"),
                                    isValidMove && "cursor-pointer"
                                )}
                            >
                                {/* Highlight Valid Move */}
                                {isValidMove && (
                                    <div className={cn(
                                        "absolute inset-0 opacity-50 animate-pulse",
                                        theme === 'cyber' ? "bg-green-500/30" : "bg-green-300"
                                    )} />
                                )}

                                {/* Piece */}
                                {piece && (
                                    <div className={cn(
                                        "w-[80%] h-[80%] rounded-full shadow-lg transition-transform duration-200 flex items-center justify-center",
                                        isSelected && "scale-110 ring-4 ring-yellow-400 z-10",

                                        // Player 1 Styling (Red)
                                        piece.player === PLAYER_ONE && theme === 'cyber' && "bg-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.8)]",
                                        piece.player === PLAYER_ONE && (theme === 'manga' || theme === 'persona') && "bg-[#D8000C] border-2 border-white shadow-[2px_2px_0px_black]",
                                        piece.player === PLAYER_ONE && theme === 'default' && "bg-red-500",

                                        // Player 2 Styling (Black)
                                        piece.player === PLAYER_TWO && theme === 'cyber' && "bg-pink-500 shadow-[0_0_15px_rgba(236,72,153,0.8)]",
                                        piece.player === PLAYER_TWO && (theme === 'manga' || theme === 'persona') && "bg-black border-2 border-[#D8000C] shadow-[2px_2px_0px_white]",
                                        piece.player === PLAYER_TWO && theme === 'default' && "bg-black"
                                    )}>
                                        {piece.isKing && <Crown size={20} className="animate-bounce" />}
                                    </div>
                                )}
                            </div>
                        );
                    })
                ))}
            </div>

            <p className={cn(
                "mt-4 text-sm opacity-60 text-center",
                theme === 'cyber' ? "text-gray-400" : "text-white font-bold"
            )}>
                {gameMode === 'bot' && turn === PLAYER_TWO ? "Bot is thinking..." : (turn === PLAYER_ONE ? "Your Turn" : "Opponent's Turn")}
            </p>
        </div>
    );
};

export default Checkers;
