import { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Trophy, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, RotateCw } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { cn } from '../utils/cn';

const BOARD_WIDTH = 10;
const BOARD_HEIGHT = 20;

const TETROMINOES = {
    I: { shape: [[1, 1, 1, 1]], color: 'cyan' },
    J: { shape: [[1, 0, 0], [1, 1, 1]], color: 'blue' },
    L: { shape: [[0, 0, 1], [1, 1, 1]], color: 'orange' },
    O: { shape: [[1, 1], [1, 1]], color: 'yellow' },
    S: { shape: [[0, 1, 1], [1, 1, 0]], color: 'green' },
    T: { shape: [[0, 1, 0], [1, 1, 1]], color: 'purple' },
    Z: { shape: [[1, 1, 0], [0, 1, 1]], color: 'red' }
};

const Tetris = ({ onBack }) => {
    const { theme } = useTheme();
    const [board, setBoard] = useState(Array.from({ length: BOARD_HEIGHT }, () => Array(BOARD_WIDTH).fill(0)));
    const [currentPiece, setCurrentPiece] = useState(null);
    const [score, setScore] = useState(0);
    const [gameOver, setGameOver] = useState(false);
    const [gameStarted, setGameStarted] = useState(false);
    const [highScore, setHighScore] = useState(() => parseInt(localStorage.getItem('tetrisHighScore')) || 0);

    const getRandomPiece = useCallback(() => {
        const types = 'IJLOSTZ';
        const type = types[Math.floor(Math.random() * types.length)];
        const piece = TETROMINOES[type];
        return {
            shape: piece.shape,
            color: piece.color,
            x: Math.floor(BOARD_WIDTH / 2) - Math.ceil(piece.shape[0].length / 2),
            y: 0
        };
    }, []);

    const resetGame = () => {
        setBoard(Array.from({ length: BOARD_HEIGHT }, () => Array(BOARD_WIDTH).fill(0)));
        setCurrentPiece(getRandomPiece());
        setScore(0);
        setGameOver(false);
        setGameStarted(false);
    };

    const checkCollision = (piece, moveX = 0, moveY = 0, rotatedShape = null) => {
        const shape = rotatedShape || piece.shape;
        for (let y = 0; y < shape.length; y++) {
            for (let x = 0; x < shape[y].length; x++) {
                if (shape[y][x]) {
                    const newX = piece.x + x + moveX;
                    const newY = piece.y + y + moveY;
                    if (
                        newX < 0 || newX >= BOARD_WIDTH ||
                        newY >= BOARD_HEIGHT ||
                        (newY >= 0 && board[newY][newX])
                    ) {
                        return true;
                    }
                }
            }
        }
        return false;
    };

    const mergePiece = () => {
        const newBoard = [...board];
        currentPiece.shape.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value) {
                    if (currentPiece.y + y < 0) {
                        setGameOver(true);
                        return;
                    }
                    newBoard[currentPiece.y + y][currentPiece.x + x] = currentPiece.color;
                }
            });
        });

        // Check lines
        let linesCleared = 0;
        for (let y = BOARD_HEIGHT - 1; y >= 0; y--) {
            if (newBoard[y].every(cell => cell !== 0)) {
                newBoard.splice(y, 1);
                newBoard.unshift(Array(BOARD_WIDTH).fill(0));
                linesCleared++;
                y++; // Check same row again
            }
        }

        if (linesCleared > 0) {
            setScore(prev => prev + (linesCleared * 100 * linesCleared)); // Bonus for multiple lines
        }

        setBoard(newBoard);
        setCurrentPiece(getRandomPiece());

        // Check immediate collision for new piece (Game Over)
        if (checkCollision({ ...getRandomPiece(), y: 0 })) {
            // Logic to check game over condition properly happens before merge usually, but simplistic here
        }
    };

    const drop = useCallback(() => {
        if (!checkCollision(currentPiece, 0, 1)) {
            setCurrentPiece(prev => ({ ...prev, y: prev.y + 1 }));
        } else {
            if (currentPiece.y < 0) {
                setGameOver(true);
                if (score > highScore) {
                    setHighScore(score);
                    localStorage.setItem('tetrisHighScore', score);
                }
            } else {
                mergePiece();
            }
        }
    }, [currentPiece, board, score, highScore]); // Dependencies simplified

    const rotate = () => {
        const rotatedShape = currentPiece.shape[0].map((_, index) =>
            currentPiece.shape.map(row => row[index]).reverse()
        );
        if (!checkCollision(currentPiece, 0, 0, rotatedShape)) {
            setCurrentPiece(prev => ({ ...prev, shape: rotatedShape }));
        }
    };

    const move = (dir) => {
        if (!checkCollision(currentPiece, dir, 0)) {
            setCurrentPiece(prev => ({ ...prev, x: prev.x + dir }));
        }
    };

    const handleKeyPress = useCallback((e) => {
        if (gameOver || !currentPiece) return;

        if (!gameStarted) {
            setGameStarted(true);
        }

        switch (e.key) {
            case 'ArrowLeft': move(-1); break;
            case 'ArrowRight': move(1); break;
            case 'ArrowDown': drop(); break;
            case 'ArrowUp': rotate(); break;
        }
    }, [currentPiece, gameOver, gameStarted, drop]); // Added drop to dep

    useEffect(() => {
        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, [handleKeyPress]);

    useEffect(() => {
        if (!gameStarted || gameOver) return;
        const interval = setInterval(drop, 800); // Game speed
        return () => clearInterval(interval);
    }, [drop, gameStarted, gameOver]);

    // Initial setup
    useEffect(() => {
        if (!currentPiece) setCurrentPiece(getRandomPiece());
    }, []);

    // Render helper
    const getCellColor = (x, y) => {
        // Check moving piece
        if (currentPiece) {
            const pieceY = y - currentPiece.y;
            const pieceX = x - currentPiece.x;
            if (
                pieceY >= 0 && pieceY < currentPiece.shape.length &&
                pieceX >= 0 && pieceX < currentPiece.shape[0].length &&
                currentPiece.shape[pieceY][pieceX]
            ) {
                return currentPiece.color;
            }
        }
        return board[y][x];
    };

    return (
        <div className="flex flex-col items-center justify-center w-full max-w-2xl mx-auto p-4">
            {/* Header */}
            <div className="flex items-center justify-between w-full mb-8">
                <button
                    onClick={onBack}
                    className={cn(
                        "px-4 py-2 font-bold transition-all",
                        theme === 'cyber' ? "text-cyan-400 hover:text-white" : "text-black hover:underline"
                    )}
                >
                    ← Back
                </button>
                <div className={cn(
                    "text-2xl font-bold uppercase",
                    theme === 'cyber' ? "text-white tracking-widest" : "text-black font-['Bangers'] tracking-wide"
                )}>
                    Tetris
                </div>
                <button
                    onClick={resetGame}
                    className={cn(
                        "p-2 rounded-full transition-all",
                        theme === 'cyber' ? "hover:bg-gray-800 text-cyan-400" : "hover:bg-gray-200 text-black border-2 border-transparent hover:border-black"
                    )}
                >
                    <RefreshCw size={24} />
                </button>
            </div>

            {/* Score Board */}
            <div className="flex gap-4 mb-6">
                <div className={cn(
                    "px-6 py-2 rounded-xl font-bold border-2",
                    theme === 'cyber'
                        ? "bg-gray-900 border-cyan-500/30 text-cyan-400"
                        : "bg-white border-black text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                )}>
                    Score: {score}
                </div>
                <div className={cn(
                    "px-6 py-2 rounded-xl font-bold border-2 flex items-center gap-2",
                    theme === 'cyber'
                        ? "bg-gray-900 border-purple-500/30 text-purple-400"
                        : "bg-white border-black text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                )}>
                    <Trophy size={16} /> High: {highScore}
                </div>
            </div>

            {/* Game Board */}
            <div
                className={cn(
                    "relative transition-all duration-300 overflow-hidden",
                    theme === 'cyber'
                        ? "border-2 border-cyan-500/20 shadow-[0_0_30px_rgba(34,211,238,0.2)] bg-gray-900"
                        : "border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] bg-white"
                )}
                style={{
                    width: 'min(80vw * 0.5, 300px)',
                    height: 'min(80vw, 600px)',
                    display: 'grid',
                    gridTemplateColumns: `repeat(${BOARD_WIDTH}, 1fr)`,
                    gridTemplateRows: `repeat(${BOARD_HEIGHT}, 1fr)`
                }}
            >
                {/* Overlay */}
                {(!gameStarted || gameOver) && (
                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm text-center p-4">
                        <h2 className={cn(
                            "text-4xl font-bold mb-4",
                            theme === 'cyber' ? "text-white" : "text-white font-['Bangers'] tracking-wide uppercase"
                        )}>
                            {gameOver ? "Game Over" : "Ready?"}
                        </h2>
                        <button
                            onClick={gameOver ? resetGame : () => setGameStarted(true)}
                            className={cn(
                                "px-8 py-3 rounded-full font-bold text-lg transition-all transform hover:scale-105",
                                theme === 'cyber'
                                    ? "bg-cyan-500 text-gray-900 shadow-[0_0_20px_rgba(34,211,238,0.5)]"
                                    : "bg-white text-black border-2 border-black shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]"
                            )}
                        >
                            {gameOver ? "Try Again" : "Start Game"}
                        </button>
                    </div>
                )}

                {/* Cells */}
                {Array.from({ length: BOARD_HEIGHT * BOARD_WIDTH }).map((_, i) => {
                    const x = i % BOARD_WIDTH;
                    const y = Math.floor(i / BOARD_WIDTH);
                    const color = getCellColor(x, y);

                    // Simplified Colors for Themes
                    const getColorStyle = (c) => {
                        if (!c) return theme === 'cyber' ? "bg-gray-800/30" : "bg-transparent";
                        if (theme === 'manga') return "bg-black border border-white";
                        // Cyber colors
                        switch (c) {
                            case 'cyan': return "bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.8)]";
                            case 'blue': return "bg-blue-600 shadow-[0_0_10px_rgba(37,99,235,0.8)]";
                            case 'orange': return "bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.8)]";
                            case 'yellow': return "bg-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.8)]";
                            case 'green': return "bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.8)]";
                            case 'purple': return "bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.8)]";
                            case 'red': return "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]";
                            default: return "bg-white";
                        }
                    };

                    return (
                        <div key={i} className={cn("w-full h-full border border-black/5", getColorStyle(color))} />
                    );
                })}
            </div>
            {/* Mobile Controls */}
            <div className="grid grid-cols-3 gap-4 mt-6 md:hidden w-full max-w-[300px]">
                <div className="col-start-2">
                    <button
                        className="w-full aspect-square bg-gray-800/80 rounded-full flex items-center justify-center border-2 border-cyan-500/50 active:bg-cyan-500/50 active:scale-95 transition-all text-white"
                        onClick={() => rotate()}
                    >
                        <RotateCw size={32} />
                    </button>
                </div>

                <div className="col-start-1 row-start-2">
                    <button
                        className="w-full aspect-square bg-gray-800/80 rounded-full flex items-center justify-center border-2 border-cyan-500/50 active:bg-cyan-500/50 active:scale-95 transition-all text-white"
                        onClick={() => move(-1)}
                    >
                        <ArrowLeft size={32} />
                    </button>
                </div>

                <div className="col-start-2 row-start-2">
                    <button
                        className="w-full aspect-square bg-gray-800/80 rounded-full flex items-center justify-center border-2 border-cyan-500/50 active:bg-cyan-500/50 active:scale-95 transition-all text-white"
                        onClick={() => drop()}
                    >
                        <ArrowDown size={32} />
                    </button>
                </div>

                <div className="col-start-3 row-start-2">
                    <button
                        className="w-full aspect-square bg-gray-800/80 rounded-full flex items-center justify-center border-2 border-cyan-500/50 active:bg-cyan-500/50 active:scale-95 transition-all text-white"
                        onClick={() => move(1)}
                    >
                        <ArrowRight size={32} />
                    </button>
                </div>
            </div>
            <p className={cn(
                "mt-4 text-sm opacity-60 text-center",
                theme === 'cyber' ? "text-gray-400" : "text-black font-bold"
            )}>
                Controls: Arrows Left/Right to Move, Up to Rotate, Down to Drop
            </p>
        </div>
    );
};

export default Tetris;
