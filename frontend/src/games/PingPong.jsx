import { useState, useEffect, useRef, useCallback } from 'react';
import { RefreshCw, Trophy, Users, Bot, ArrowUp, ArrowDown } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { cn } from '../utils/cn';

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 450;
const PADDLE_HEIGHT = 80;
const PADDLE_WIDTH = 10;
const BALL_SIZE = 10;
const PADDLE_SPEED = 8;
const INITIAL_BALL_SPEED = 5;

const PingPong = ({ onBack }) => {
    const { theme } = useTheme();
    const canvasRef = useRef(null);
    const [gameMode, setGameMode] = useState(null); // 'bot' or '2p'
    const [gameOver, setGameOver] = useState(false);
    const [score, setScore] = useState({ p1: 0, p2: 0 }); // p1 left, p2 right
    const [winner, setWinner] = useState(null);

    // Game State Refs (using refs for smooth loop without re-renders)
    const gameState = useRef({
        p1Y: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
        p2Y: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
        ball: { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT / 2, dx: INITIAL_BALL_SPEED, dy: INITIAL_BALL_SPEED },
        keys: {}
    });

    const requestRef = useRef();

    const resetGame = () => {
        gameState.current = {
            p1Y: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
            p2Y: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
            ball: { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT / 2, dx: (Math.random() > 0.5 ? 1 : -1) * INITIAL_BALL_SPEED, dy: (Math.random() * 2 - 1) * INITIAL_BALL_SPEED },
            keys: gameState.current.keys // Keep keys
        };
        setGameOver(false);
        setWinner(null);
        setScore({ p1: 0, p2: 0 });
    };

    const resetBall = () => {
        gameState.current.ball = {
            x: CANVAS_WIDTH / 2,
            y: CANVAS_HEIGHT / 2,
            dx: (gameState.current.ball.dx > 0 ? -1 : 1) * INITIAL_BALL_SPEED, // Serve to loser
            dy: (Math.random() * 2 - 1) * INITIAL_BALL_SPEED
        };
    };

    const update = () => {
        if (!gameMode || gameOver) return;
        const state = gameState.current;

        // Player 1 (Left) Controls - W/S
        if (state.keys['w'] && state.p1Y > 0) state.p1Y -= PADDLE_SPEED;
        if (state.keys['s'] && state.p1Y < CANVAS_HEIGHT - PADDLE_HEIGHT) state.p1Y += PADDLE_SPEED;

        // Player 2 (Right) Controls - Arrows / AI
        if (gameMode === '2p') {
            if (state.keys['arrowup'] && state.p2Y > 0) state.p2Y -= PADDLE_SPEED;
            if (state.keys['arrowdown'] && state.p2Y < CANVAS_HEIGHT - PADDLE_HEIGHT) state.p2Y += PADDLE_SPEED;
        } else {
            // Simple AI
            const center = state.p2Y + PADDLE_HEIGHT / 2;
            if (center < state.ball.y - 10) state.p2Y += PADDLE_SPEED * 0.8; // Sloppy tracking
            else if (center > state.ball.y + 10) state.p2Y -= PADDLE_SPEED * 0.8;
            // Clamp AI
            state.p2Y = Math.max(0, Math.min(CANVAS_HEIGHT - PADDLE_HEIGHT, state.p2Y));
        }

        // Ball Movement
        state.ball.x += state.ball.dx;
        state.ball.y += state.ball.dy;

        // Wall Collisions (Top/Bottom)
        if (state.ball.y <= 0 || state.ball.y >= CANVAS_HEIGHT - BALL_SIZE) {
            state.ball.dy *= -1;
        }

        // Paddle Collisions
        // Left Paddle
        if (
            state.ball.x <= PADDLE_WIDTH + 10 && // Check X
            state.ball.x >= 10 &&
            state.ball.y + BALL_SIZE >= state.p1Y &&
            state.ball.y <= state.p1Y + PADDLE_HEIGHT
        ) {
            state.ball.dx *= -1.1; // Speed up
            state.ball.x = PADDLE_WIDTH + 10 + 1; // Unstick
        }

        // Right Paddle
        if (
            state.ball.x >= CANVAS_WIDTH - PADDLE_WIDTH - 10 - BALL_SIZE && // Check X
            state.ball.x <= CANVAS_WIDTH - 10 &&
            state.ball.y + BALL_SIZE >= state.p2Y &&
            state.ball.y <= state.p2Y + PADDLE_HEIGHT
        ) {
            state.ball.dx *= -1.1; // Speed up
            state.ball.x = CANVAS_WIDTH - PADDLE_WIDTH - 10 - BALL_SIZE - 1; // Unstick
        }

        // Scoring
        if (state.ball.x < 0) {
            setScore(s => {
                const newScore = { ...s, p2: s.p2 + 1 };
                if (newScore.p2 >= 5) { setGameOver(true); setWinner(gameMode === '2p' ? 'Player 2' : 'Bot'); }
                return newScore;
            });
            resetBall();
        } else if (state.ball.x > CANVAS_WIDTH) {
            setScore(s => {
                const newScore = { ...s, p1: s.p1 + 1 };
                if (newScore.p1 >= 5) { setGameOver(true); setWinner('Player 1'); }
                return newScore;
            });
            resetBall();
        }
    };

    const draw = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const state = gameState.current;

        // Clear
        ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // Styling
        ctx.fillStyle = theme === 'cyber' ? '#0f172a' : '#ffffff';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT); // Background

        // Net
        ctx.strokeStyle = theme === 'cyber' ? '#22d3ee' : '#000000';
        ctx.setLineDash([10, 15]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(CANVAS_WIDTH / 2, 0);
        ctx.lineTo(CANVAS_WIDTH / 2, CANVAS_HEIGHT);
        ctx.stroke();
        ctx.setLineDash([]);

        // Paddles
        ctx.fillStyle = theme === 'cyber' ? '#22d3ee' : '#000000';
        // P1
        ctx.fillRect(10, state.p1Y, PADDLE_WIDTH, PADDLE_HEIGHT);
        // P2
        ctx.fillRect(CANVAS_WIDTH - 10 - PADDLE_WIDTH, state.p2Y, PADDLE_WIDTH, PADDLE_HEIGHT);

        // Paddle Effects for Cyber
        if (theme === 'cyber') {
            ctx.shadowColor = '#22d3ee';
            ctx.shadowBlur = 20;
            ctx.fillStyle = '#ffffff'; // White core
            ctx.fillRect(10, state.p1Y, PADDLE_WIDTH, PADDLE_HEIGHT);
            ctx.fillRect(CANVAS_WIDTH - 10 - PADDLE_WIDTH, state.p2Y, PADDLE_WIDTH, PADDLE_HEIGHT);
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#22d3ee'; // Reset
        }

        // Ball
        ctx.beginPath();
        ctx.arc(state.ball.x + BALL_SIZE / 2, state.ball.y + BALL_SIZE / 2, BALL_SIZE / 2, 0, Math.PI * 2);
        if (theme === 'cyber') {
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = '#f472b6'; // Pink glow
            ctx.shadowBlur = 15;
        } else {
            ctx.fillStyle = '#000000';
        }
        ctx.fill();
        ctx.shadowBlur = 0;
    };

    const loop = (time) => {
        update();
        draw();
        requestRef.current = requestAnimationFrame(loop);
    };

    useEffect(() => {
        requestRef.current = requestAnimationFrame(loop);

        const handleKeyDown = (e) => gameState.current.keys[e.key.toLowerCase()] = true;
        const handleKeyUp = (e) => gameState.current.keys[e.key.toLowerCase()] = false;

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);

        return () => {
            cancelAnimationFrame(requestRef.current);
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, [gameMode, gameOver, theme]);

    return (
        <div className="flex flex-col items-center justify-center w-full max-w-4xl mx-auto p-4">
            {/* Header */}
            <div className="flex items-center justify-between w-full mb-4">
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
                    Neon Pong
                </div>
                {/* Mode Indicator */}
                <div className={cn(
                    "font-bold px-4 py-1 rounded-full border",
                    theme === 'cyber' ? "bg-gray-800 border-cyan-500 text-cyan-400" : "bg-black text-white"
                )}>
                    {gameMode === '2p' ? '2 Players' : 'vs Bot'}
                </div>
            </div>

            {/* Menu (If no mode selected or Game Over) */}
            {!gameMode || gameOver ? (
                <div className="absolute z-20 inset-0 flex items-center justify-center bg-black/80 backdrop-blur-sm">
                    <div className={cn(
                        "p-8 rounded-xl max-w-md w-full text-center space-y-6 animate-in zoom-in",
                        theme === 'cyber'
                            ? "bg-slate-900 border border-cyan-500 shadow-[0_0_50px_rgba(34,211,238,0.2)]"
                            : "bg-white border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]"
                    )}>
                        <h2 className={cn(
                            "text-4xl font-black uppercase tracking-wide",
                            theme === 'cyber' ? "text-white font-sans" : "text-black font-['Bangers']"
                        )}>
                            {gameOver ? (
                                <span>Winner: <span className={theme === 'cyber' ? "text-cyan-400" : "text-cyan-600"}>{winner}</span></span>
                            ) : "Select Mode"}
                        </h2>

                        <div className="grid grid-cols-2 gap-4">
                            <button
                                onClick={() => { setGameMode('bot'); resetGame(); }}
                                className={cn(
                                    "p-6 border-2 transition-all flex flex-col items-center gap-2 group rounded-xl",
                                    theme === 'cyber'
                                        ? "border-cyan-500 text-cyan-400 hover:bg-cyan-500 hover:text-slate-900 hover:shadow-[0_0_20px_rgba(34,211,238,0.5)]"
                                        : "border-black text-black hover:bg-black hover:text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] border-4"
                                )}
                            >
                                <Bot size={48} className="group-hover:scale-110 transition-transform" />
                                <span className="font-bold text-lg">VS Bot</span>
                            </button>
                            <button
                                onClick={() => { setGameMode('2p'); resetGame(); }}
                                className={cn(
                                    "p-6 border-2 transition-all flex flex-col items-center gap-2 group rounded-xl",
                                    theme === 'cyber'
                                        ? "border-pink-500 text-pink-400 hover:bg-pink-500 hover:text-slate-900 hover:shadow-[0_0_20px_rgba(236,72,153,0.5)]"
                                        : "border-black text-black hover:bg-black hover:text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] border-4"
                                )}
                            >
                                <Users size={48} className="group-hover:scale-110 transition-transform" />
                                <span className="font-bold text-lg">2 Players</span>
                            </button>
                        </div>
                    </div>
                </div>
            ) : null}

            {/* Scale Container to fit screen */}
            <div className="w-full aspect-video max-w-4xl relative">
                {/* Score Overlay */}
                <div className="absolute top-4 left-0 right-0 flex justify-between px-20 pointer-events-none">
                    <div className={cn("text-6xl font-black font-['Bangers']", theme === 'cyber' ? "text-cyan-500 opacity-50" : "text-gray-300")}>{score.p1}</div>
                    <div className={cn("text-6xl font-black font-['Bangers']", theme === 'cyber' ? "text-pink-500 opacity-50" : "text-gray-300")}>{score.p2}</div>
                </div>

                <canvas
                    ref={canvasRef}
                    width={CANVAS_WIDTH}
                    height={CANVAS_HEIGHT}
                    className={cn(
                        "w-full h-full rounded-lg shadow-2xl border-4",
                        theme === 'cyber'
                            ? "border-cyan-500/30 shadow-[0_0_40px_rgba(34,211,238,0.2)]"
                            : "border-black bg-white"
                    )}
                />
            </div>

            {/* Mobile Controls */}
            <div className="flex gap-8 mt-6 md:hidden w-full max-w-[300px] justify-center">
                <button
                    className="p-6 bg-gray-800/80 rounded-full border-2 border-cyan-500/50 active:bg-cyan-500/50 active:scale-95 transition-all text-white select-none touch-none"
                    onTouchStart={(e) => { e.preventDefault(); gameState.current.keys['w'] = true; }}
                    onTouchEnd={(e) => { e.preventDefault(); gameState.current.keys['w'] = false; }}
                    onMouseDown={() => gameState.current.keys['w'] = true}
                    onMouseUp={() => gameState.current.keys['w'] = false}
                    onMouseLeave={() => gameState.current.keys['w'] = false}
                >
                    <ArrowUp size={40} />
                </button>

                <button
                    className="p-6 bg-gray-800/80 rounded-full border-2 border-cyan-500/50 active:bg-cyan-500/50 active:scale-95 transition-all text-white select-none touch-none"
                    onTouchStart={(e) => { e.preventDefault(); gameState.current.keys['s'] = true; }}
                    onTouchEnd={(e) => { e.preventDefault(); gameState.current.keys['s'] = false; }}
                    onMouseDown={() => gameState.current.keys['s'] = true}
                    onMouseUp={() => gameState.current.keys['s'] = false}
                    onMouseLeave={() => gameState.current.keys['s'] = false}
                >
                    <ArrowDown size={40} />
                </button>
            </div>

            <p className={cn(
                "mt-4 text-sm opacity-60 text-center hidden md:block",
                theme === 'cyber' ? "text-gray-400" : "text-black font-bold"
            )}>
                P1: W/S &nbsp;|&nbsp; P2 (if 2P): Up/Down
            </p>
        </div>
    );
};

export default PingPong;
