import { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Trophy, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { cn } from '../utils/cn';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: 0 };
const SPEED = 150;

const Snake = ({ onBack }) => {
    const { theme } = useTheme();
    const [snake, setSnake] = useState(INITIAL_SNAKE);
    const [food, setFood] = useState({ x: 15, y: 5 });
    const [direction, setDirection] = useState(INITIAL_DIRECTION);
    const [gameOver, setGameOver] = useState(false);
    const [score, setScore] = useState(0);
    const [gameStarted, setGameStarted] = useState(false);
    const [highScore, setHighScore] = useState(() => parseInt(localStorage.getItem('snakeHighScore')) || 0);

    const generateFood = useCallback((currentSnake) => {
        let newFood;
        while (true) {
            newFood = {
                x: Math.floor(Math.random() * GRID_SIZE),
                y: Math.floor(Math.random() * GRID_SIZE)
            };
            const isOnSnake = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
            if (!isOnSnake) break;
        }
        return newFood;
    }, []);

    const resetGame = () => {
        setSnake(INITIAL_SNAKE);
        setDirection(INITIAL_DIRECTION);
        setScore(0);
        setGameOver(false);
        setGameStarted(false);
        setFood(generateFood(INITIAL_SNAKE));
    };

    const handleKeyPress = useCallback((e) => {
        if (gameOver) return;

        const { key } = e;
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(key)) {
            e.preventDefault(); // Prevent page scrolling
            if (!gameStarted) {
                setGameStarted(true);
            }
        }

        setDirection((prev) => {
            switch (key) {
                case 'ArrowUp': return prev.y === 1 ? prev : { x: 0, y: -1 };
                case 'ArrowDown': return prev.y === -1 ? prev : { x: 0, y: 1 };
                case 'ArrowLeft': return prev.x === 1 ? prev : { x: -1, y: 0 };
                case 'ArrowRight': return prev.x === -1 ? prev : { x: 1, y: 0 };
                default: return prev;
            }
        });
    }, [gameOver, gameStarted]);

    useEffect(() => {
        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, [handleKeyPress]);

    useEffect(() => {
        if (!gameStarted || gameOver) return;

        const moveSnake = setInterval(() => {
            setSnake((prevSnake) => {
                // Don't move if direction is 0,0 (start state)
                if (direction.x === 0 && direction.y === 0) return prevSnake;

                const head = prevSnake[0];
                const newHead = { x: head.x + direction.x, y: head.y + direction.y };

                // Check collisions
                if (
                    newHead.x < 0 || newHead.x >= GRID_SIZE ||
                    newHead.y < 0 || newHead.y >= GRID_SIZE ||
                    prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)
                ) {
                    setGameOver(true);
                    if (score > highScore) {
                        setHighScore(score);
                        localStorage.setItem('snakeHighScore', score);
                    }
                    return prevSnake;
                }

                const newSnake = [newHead, ...prevSnake];

                // Check food
                if (newHead.x === food.x && newHead.y === food.y) {
                    setScore(s => s + 10);
                    setFood(generateFood(newSnake));
                } else {
                    newSnake.pop();
                }

                return newSnake;
            });
        }, SPEED);

        return () => clearInterval(moveSnake);
    }, [gameStarted, gameOver, direction, food, score, highScore, generateFood]);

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
                    Snake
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
                    "relative transition-all duration-300",
                    theme === 'cyber'
                        ? "border-2 border-cyan-500/20 shadow-[0_0_30px_rgba(34,211,238,0.2)] bg-gray-900"
                        : "border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] bg-white"
                )}
                style={{
                    width: 'min(80vw, 400px)',
                    height: 'min(80vw, 400px)',
                    display: 'grid',
                    gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
                    gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`
                }}
            >
                {/* Overlay for Game Over / Start */}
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

                {/* Grid Cells */}
                {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
                    const x = i % GRID_SIZE;
                    const y = Math.floor(i / GRID_SIZE);
                    const isSnake = snake.some(s => s.x === x && s.y === y);
                    const isFood = food.x === x && food.y === y;
                    const isHead = snake[0].x === x && snake[0].y === y;

                    return (
                        <div
                            key={i}
                            className={cn(
                                "w-full h-full transition-all duration-100",
                                isSnake && theme === 'cyber' && "bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]",
                                isSnake && theme === 'manga' && "bg-black",
                                isHead && theme === 'cyber' && "bg-white", // Head highlight
                                isFood && theme === 'cyber' && "bg-purple-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(168,85,247,0.8)]",
                                isFood && theme === 'manga' && "bg-black rounded-full border-4 border-white ring-2 ring-black",
                                !isSnake && !isFood && theme === 'cyber' && "bg-gray-800/30",
                                !isSnake && !isFood && theme === 'manga' && "bg-transparent"
                            )}
                        />
                    );
                })}
            </div>

            {/* Mobile Controls (Styled & Optimized) */}
            <div className="grid grid-cols-3 gap-2 mt-8 md:hidden w-full max-w-[250px]">
                <div />
                <button
                    onTouchStart={(e) => { e.preventDefault(); if (!gameOver) setDirection({ x: 0, y: -1 }); }}
                    onClick={() => !gameOver && setDirection({ x: 0, y: -1 })}
                    className="aspect-square bg-gray-800/80 rounded-xl flex items-center justify-center border-2 border-cyan-500/50 active:bg-cyan-500/50 active:scale-95 transition-all text-white touch-none"
                >
                    <ArrowUp size={28} />
                </button>
                <div />

                <button
                    onTouchStart={(e) => { e.preventDefault(); if (!gameOver) setDirection({ x: -1, y: 0 }); }}
                    onClick={() => !gameOver && setDirection({ x: -1, y: 0 })}
                    className="aspect-square bg-gray-800/80 rounded-xl flex items-center justify-center border-2 border-cyan-500/50 active:bg-cyan-500/50 active:scale-95 transition-all text-white touch-none"
                >
                    <ArrowLeft size={28} />
                </button>
                <button
                    onTouchStart={(e) => { e.preventDefault(); if (!gameOver) setDirection({ x: 0, y: 1 }); }}
                    onClick={() => !gameOver && setDirection({ x: 0, y: 1 })}
                    className="aspect-square bg-gray-800/80 rounded-xl flex items-center justify-center border-2 border-cyan-500/50 active:bg-cyan-500/50 active:scale-95 transition-all text-white touch-none"
                >
                    <ArrowDown size={28} />
                </button>
                <button
                    onTouchStart={(e) => { e.preventDefault(); if (!gameOver) setDirection({ x: 1, y: 0 }); }}
                    onClick={() => !gameOver && setDirection({ x: 1, y: 0 })}
                    className="aspect-square bg-gray-800/80 rounded-xl flex items-center justify-center border-2 border-cyan-500/50 active:bg-cyan-500/50 active:scale-95 transition-all text-white touch-none"
                >
                    <ArrowRight size={28} />
                </button>
            </div>

            <p className={cn(
                "mt-4 text-sm opacity-60",
                theme === 'cyber' ? "text-gray-400" : "text-black font-bold"
            )}>
                Use Arrow Keys to Move
            </p>
        </div>
    );
};

export default Snake;
