import { useState, useRef, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { cn } from '../utils/cn';

import TicTacToe from '../games/TicTacToe';
import Snake from '../games/Snake';
import Tetris from '../games/Tetris';
import Racing from '../games/Racing';
import PingPong from '../games/PingPong';
import Checkers from '../games/Checkers';
import ChessGame from '../games/Chess';
import UnoGame from '../games/UnoGame';
import { Gamepad2, Play, Activity, LayoutGrid, Zap, Trophy, Grid3x3, Crown, Maximize, Minimize, Layers } from 'lucide-react';

const GameHub = () => {
    const { theme } = useTheme();
    const { t } = useLanguage(); // Assuming you will add translations later
    const [activeGame, setActiveGame] = useState(null);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const gameContainerRef = useRef(null);

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            gameContainerRef.current.requestFullscreen().catch(err => {
                console.error(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
            });
        } else {
            document.exitFullscreen();
        }
    };

    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
    }, []);

    const GAMES = [
        {
            id: 'tictactoe',
            title: 'Tic-Tac-Toe',
            description: 'Classic strategy game. Challenge the system or a friend.',
            icon: Gamepad2,
            component: TicTacToe,
            color: 'cyan'
        },
        {
            id: 'snake',
            title: 'Snake',
            description: 'Navigate the grid, collect energy, and grow. Don\'t crash!',
            icon: Activity,
            component: Snake,
            color: 'green'
        },
        {
            id: 'tetris',
            title: 'Tetris',
            description: 'Stack the falling blocks. Clear lines to score big.',
            icon: LayoutGrid,
            component: Tetris,
            color: 'purple'
        },
        {
            id: 'racing',
            title: 'Turbo Race',
            description: 'Dodge enemies at high speed. Reflexes are key.',
            icon: Zap,
            component: Racing,
            color: 'yellow'
        },
        {
            id: 'pingpong',
            title: 'Neon Pong',
            description: 'The classic paddle game. Play vs Bot or a Friend.',
            icon: Trophy,
            component: PingPong,
            color: 'pink'
        },
        {
            id: 'checkers',
            title: 'Checkers',
            description: 'Classic board strategy. Capture all enemy pieces.',
            icon: Grid3x3,
            component: Checkers,

            color: 'red'
        },
        {
            id: 'chess',
            title: 'Chess Master',
            description: 'The ultimate strategy game. Vs Bot or 2P.',
            icon: Crown,
            component: ChessGame,
            color: 'blue'
        },
        {
            id: 'uno',
            title: 'UNO Client',
            description: 'Classic card game. 4 Players Online.',
            icon: Layers,
            component: UnoGame,
            color: 'red'
        },
    ];

    if (activeGame) {
        const GameComponent = GAMES.find(g => g.id === activeGame)?.component;
        return (
            <div
                ref={gameContainerRef}
                className={cn(
                    "min-h-screen flex flex-col items-center animate-in fade-in zoom-in-95 duration-300 relative",
                    isFullscreen
                        ? "justify-center bg-black pt-0" // Fullscreen styles
                        : "pt-24 px-4 bg-transparent" // Normal styles
                )}
            >
                {/* Fullscreen Toggle Button */}
                <button
                    onClick={toggleFullscreen}
                    className={cn(
                        "absolute right-4 z-50 p-3 rounded-full transition-all duration-300",
                        isFullscreen
                            ? "top-4 bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm"
                            : cn(
                                "top-28", // Position below Navbar (pt-24 + padding)
                                theme === 'cyber'
                                    ? "bg-gray-800 text-cyan-400 border border-cyan-500/30 hover:bg-gray-700"
                                    : "bg-[#D8000C] text-white border border-white hover:bg-white hover:text-[#D8000C] transform -skew-x-12 shadow-[4px_4px_0px_white]"
                            )
                    )}
                    title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
                >
                    {isFullscreen ? <Minimize size={24} /> : <Maximize size={24} />}
                </button>

                {GameComponent && <GameComponent onBack={() => {
                    if (isFullscreen) document.exitFullscreen();
                    setActiveGame(null);
                }} />}
            </div>
        );
    }

    return (
        <div className="min-h-screen pt-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-20 relative">
            {theme === 'persona' && (
                <div className="absolute inset-0 pointer-events-none z-0 bg-[#1a1a1a]">
                    <div className="absolute inset-0 opacity-20 persona-bg-pattern animate-[pulse_8s_ease-in-out_infinite]" />
                    <div className="absolute top-20 left-0 w-full h-32 bg-[#D8000C] opacity-10 -skew-y-2 pointer-events-none" />
                </div>
            )}
            <div className="relative z-10">
                {/* Header */}
                <div className="text-center mb-16">
                    <h1 className={cn(
                        "text-4xl md:text-7xl font-black mb-4 transition-all duration-300",
                        theme === 'cyber'
                            ? "text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 drop-shadow-[0_0_10px_rgba(34,211,238,0.5)]"
                            : "text-white italic uppercase tracking-tighter transform -skew-x-[10deg] drop-shadow-[5px_5px_0px_#D8000C] inline-block border-b-4 border-[#D8000C] pr-6"
                    )}>
                        Game Hub
                    </h1>
                    <p className={cn(
                        "text-base md:text-lg max-w-2xl mx-auto",
                        theme === 'cyber' ? "text-gray-400" : "text-gray-300 font-bold bg-black inline-block px-3 py-1 transform skew-x-[-10deg] border border-[#D8000C]"
                    )}>
                        Select a game to start playing. Earn high scores and unlock achievements!
                    </p>
                </div>

                {/* Game Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {GAMES.map((game) => (
                        <div
                            key={game.id}
                            onClick={() => setActiveGame(game.id)}
                            className={cn(
                                "group relative overflow-hidden cursor-pointer transition-all duration-300 h-64 flex flex-col",
                                theme === 'cyber'
                                    ? "bg-gray-900 rounded-2xl border border-gray-800 hover:border-cyan-500 hover:shadow-[0_0_30px_rgba(34,211,238,0.2)]"
                                    : "bg-black border border-[#D8000C] shadow-[5px_5px_0px_#D8000C] hover:shadow-[8px_8px_0px_white] hover:-translate-y-1 transform -skew-x-2 hover:rotate-1"
                            )}
                        >
                            {/* Card Background Effect */}
                            {theme === 'cyber' && (
                                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                            )}

                            {/* Icon Area */}
                            <div className={cn(
                                "flex-1 flex items-center justify-center relative overflow-hidden",
                                theme === 'cyber' ? "bg-gray-800/50" : "bg-[#111] border-b-2 border-[#D8000C] group-hover:bg-[#D8000C] transition-colors duration-300"
                            )}>
                                <game.icon
                                    size={56}
                                    className={cn(
                                        "transition-transform duration-500 group-hover:scale-110",
                                        theme === 'cyber' ? "text-cyan-400 group-hover:text-cyan-300 drop-shadow-[0_0_15px_rgba(34,211,238,0.5)]" : "text-white group-hover:text-white"
                                    )}
                                />
                            </div>

                            {/* Content Area */}
                            <div className="p-4 relative z-10">
                                <h3 className={cn(
                                    "text-xl font-bold mb-1",
                                    theme === 'cyber' ? "text-white" : "text-white font-black italic tracking-wider text-xl transform skew-x-[-5deg]"
                                )}>
                                    {game.title}
                                </h3>
                                <p className={cn(
                                    "line-clamp-2 text-sm mb-3",
                                    theme === 'cyber' ? "text-gray-400" : "text-gray-400 font-bold"
                                )}>
                                    {game.description}
                                </p>

                                <button className={cn(
                                    "w-full py-2 text-sm font-bold flex items-center justify-center gap-2 transition-all",
                                    theme === 'cyber'
                                        ? "rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 group-hover:bg-cyan-500 group-hover:text-gray-900"
                                        : "bg-[#D8000C] text-white border border-white group-hover:bg-white group-hover:text-[#D8000C] transform -skew-x-12 shadow-[3px_3px_0px_white]"
                                )}>
                                    <Play size={14} fill="currentColor" />
                                    Play Now
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default GameHub;
