import { useState, useEffect, useCallback, useRef } from 'react';
import { RefreshCw, Trophy, ArrowLeft, ArrowRight, Zap, AlertTriangle } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { cn } from '../utils/cn';

const LANES = 3;
const GAME_SPEED_START = 10;
const SPAWN_RATE_START = 1500;

const Racing = ({ onBack }) => {
    const { theme } = useTheme();
    const [lane, setLane] = useState(1); // 0, 1, 2
    const [obstacles, setObstacles] = useState([]);
    const [score, setScore] = useState(0);
    const [gameOver, setGameOver] = useState(false);
    const [gameStarted, setGameStarted] = useState(false);
    const [highScore, setHighScore] = useState(() => parseInt(localStorage.getItem('racingHighScore')) || 0);
    const [speed, setSpeed] = useState(GAME_SPEED_START);

    const requestRef = useRef();
    const lastTimeRef = useRef();
    const spawnTimeRef = useRef(0);

    const moveLane = (dir) => {
        if (gameOver) return;
        if (!gameStarted) setGameStarted(true);
        setLane(prev => Math.max(0, Math.min(LANES - 1, prev + dir)));
    };

    const resetGame = () => {
        setLane(1);
        setObstacles([]);
        setScore(0);
        setGameOver(false);
        setGameStarted(false);
        setSpeed(GAME_SPEED_START);
        spawnTimeRef.current = 0;
    };

    const updateGame = useCallback((time) => {
        if (!lastTimeRef.current) lastTimeRef.current = time;
        const deltaTime = time - lastTimeRef.current;
        lastTimeRef.current = time;

        if (!gameStarted || gameOver) {
            requestRef.current = requestAnimationFrame(updateGame);
            return;
        }

        // Spawn Obstacles
        spawnTimeRef.current += deltaTime;
        if (spawnTimeRef.current > Math.max(500, SPAWN_RATE_START - score * 5)) {
            spawnTimeRef.current = 0;
            const randomLane = Math.floor(Math.random() * LANES);
            setObstacles(prev => [...prev, { lane: randomLane, y: -20, id: Date.now() }]);
        }

        // Move Obstacles & Collision
        setObstacles(prev => {
            const next = prev.map(obs => ({ ...obs, y: obs.y + (speed * (deltaTime / 16)) }));

            // Check Collision
            // Player is at Y ~80-90% (let's say 80% to 90% of container height)
            // Container height is assumed 100% for calculation relative to viewport
            // Actually, let's work in percentage 0-100
            const playerY = 80; // Player position

            for (let obs of next) {
                if (obs.lane === lane && obs.y > playerY - 5 && obs.y < playerY + 10) {
                    setGameOver(true);
                    if (score > highScore) {
                        setHighScore(score);
                        localStorage.setItem('racingHighScore', score);
                    }
                }
            }

            // Remove off-screen and increment score
            const kept = next.filter(obs => obs.y < 120);
            if (kept.length < next.length) {
                setScore(s => s + (next.length - kept.length) * 10);
                setSpeed(s => Math.min(30, s + 0.1)); // Increase speed slowly
            }
            return kept;
        });

        requestRef.current = requestAnimationFrame(updateGame);
    }, [gameStarted, gameOver, lane, score, highScore, speed]);

    useEffect(() => {
        requestRef.current = requestAnimationFrame(updateGame);
        return () => cancelAnimationFrame(requestRef.current);
    }, [updateGame]);

    const handleKeyDown = useCallback((e) => {
        if (e.key === 'ArrowLeft') moveLane(-1);
        if (e.key === 'ArrowRight') moveLane(1);
    }, [gameOver, gameStarted]);

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);

    return (
        <div className="flex flex-col items-center justify-center w-full max-w-lg mx-auto p-4 overflow-hidden">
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
                    Turbo Race
                </div>
                <div className={cn(
                    "font-bold flex items-center gap-2",
                    theme === 'cyber' ? "text-yellow-400" : "text-black"
                )}>
                    Score: {score}
                </div>
            </div>

            {/* Game Container */}
            <div className={cn(
                "relative w-full aspect-[3/4] max-h-[600px] overflow-hidden rounded-xl border-4 transition-all",
                theme === 'cyber'
                    ? "bg-gray-900 border-cyan-500/50 shadow-[0_0_30px_rgba(34,211,238,0.2)]"
                    : "bg-white border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]"
            )}>
                {/* Overlay */}
                {(!gameStarted || gameOver) && (
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm text-center p-4">
                        <h2 className={cn(
                            "text-4xl font-bold mb-4",
                            theme === 'cyber' ? "text-white" : "text-white font-['Bangers'] tracking-wide uppercase"
                        )}>
                            {gameOver ? "CRASHED!" : "READY?"}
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
                            {gameOver ? "Retry" : "Drive"}
                        </button>
                    </div>
                )}

                {/* Road Lines */}
                <div className="absolute inset-0 flex">
                    <div className="flex-1 border-r-2 border-dashed border-gray-500/30"></div>
                    <div className="flex-1 border-r-2 border-dashed border-gray-500/30"></div>
                    <div className="flex-1"></div>
                </div>

                {/* Manga Speed Lines Effect */}
                {theme === 'manga' && gameStarted && !gameOver && (
                    <div className="absolute inset-0 pointer-events-none opacity-20">
                        <div className="absolute top-0 bottom-0 left-0 w-8 bg-black animate-pulse" style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%, 0 100%)' }}></div>
                        <div className="absolute top-0 bottom-0 right-0 w-8 bg-black animate-pulse" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 100%)' }}></div>
                    </div>
                )}
                {/* Cyber Grid Moving Effect */}
                {theme === 'cyber' && gameStarted && !gameOver && (
                    <div className="absolute inset-0 pointer-events-none opacity-20 bg-[linear-gradient(rgba(34,211,238,0.1)_1px,transparent_1px)] bg-[size:100%_40px] animate-[fly_0.5s_linear_infinite]" />
                )}

                {/* Player Car */}
                <div
                    className="absolute bottom-[20%] w-1/3 transition-all duration-200 ease-out flex justify-center"
                    style={{ left: `${lane * 33.33}%` }}
                >
                    <div className={cn(
                        "w-12 h-20 rounded-lg flex items-center justify-center relative",
                        theme === 'cyber'
                            ? "bg-cyan-500 shadow-[0_0_20px_rgba(34,211,238,0.8)]"
                            : "bg-black border-2 border-white"
                    )}>
                        {/* Car Details */}
                        {theme === 'cyber' ? (
                            <Zap size={24} className="text-gray-900" fill="currentColor" />
                        ) : (
                            <div className="text-white text-xs font-bold rotate-[-90deg]">CAR</div>
                        )}
                        {/* Headlights */}
                        <div className="absolute -top-10 w-full flex justify-between px-1 opacity-50">
                            <div className={cn("w-2 h-16 bg-gradient-to-t from-transparent", theme === 'cyber' ? "to-yellow-300" : "to-white")}></div>
                            <div className={cn("w-2 h-16 bg-gradient-to-t from-transparent", theme === 'cyber' ? "to-yellow-300" : "to-white")}></div>
                        </div>
                    </div>
                </div>

                {/* Obstacles */}
                {obstacles.map(obs => (
                    <div
                        key={obs.id}
                        className="absolute w-1/3 flex justify-center"
                        style={{
                            left: `${obs.lane * 33.33}%`,
                            top: `${obs.y}%`
                        }}
                    >
                        <div className={cn(
                            "w-12 h-12 flex items-center justify-center rounded-md",
                            theme === 'cyber'
                                ? "bg-red-500/80 border border-red-400 shadow-[0_0_15px_rgba(239,68,68,0.6)]"
                                : "bg-white border-4 border-black"
                        )}>
                            <AlertTriangle size={24} className={theme === 'cyber' ? 'text-black' : 'text-black'} />
                        </div>
                    </div>
                ))}
            </div>

            {/* Controls Info */}
            <div className="flex gap-8 mt-6">
                <button
                    onClick={() => moveLane(-1)}
                    className="p-4 bg-gray-200/20 rounded-full border border-gray-500/50 active:bg-gray-500/50 transition-all"
                >
                    <ArrowLeft size={32} />
                </button>
                <button
                    onClick={() => moveLane(1)}
                    className="p-4 bg-gray-200/20 rounded-full border border-gray-500/50 active:bg-gray-500/50 transition-all"
                >
                    <ArrowRight size={32} />
                </button>
            </div>
            <p className="mt-2 text-sm opacity-60">
                Left / Right to Dodge
            </p>
            <style jsx>{`
                @keyframes fly {
                    from { background-position: 0 0; }
                    to { background-position: 0 40px; }
                }
            `}</style>
        </div>
    );
};

export default Racing;
