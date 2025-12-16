import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Sparkles, Skull, Zap, RefreshCw, Code, Gamepad2, Sun, SearchX, AlertTriangle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { cn } from '../utils/cn';

const FORTUNES = [
    { key: 'LEGENDARY', cyberColor: "text-yellow-400", mangaColor: "text-[#D8000C] drop-shadow-[2px_2px_0px_white]" },
    { key: 'GREAT', cyberColor: "text-green-400", mangaColor: "text-white" },
    { key: 'GOOD', cyberColor: "text-blue-400", mangaColor: "text-white" },
    { key: 'OKAY', cyberColor: "text-gray-400", mangaColor: "text-gray-400" },
    { key: 'BAD', cyberColor: "text-orange-500", mangaColor: "text-gray-500 line-through decoration-[#D8000C]" },
    { key: 'TERRIBLE', cyberColor: "text-red-600", mangaColor: "text-[#D8000C] font-black uppercase tracking-widest" },
];

const Fortune = () => {
    const { theme } = useTheme();
    const { t } = useLanguage();
    const [username, setUsername] = useState('');
    const [history, setHistory] = useState(() => {
        try {
            const saved = localStorage.getItem('fortune_history');
            return saved ? JSON.parse(saved) : [];
        } catch (e) {
            console.error("Failed to load history", e);
            return [];
        }
    });
    const [showHistory, setShowHistory] = useState(false);

    const [fortune, setFortune] = useState(null);
    const [loading, setLoading] = useState(false);
    const [displayFortune, setDisplayFortune] = useState(null);
    const [category, setCategory] = useState('daily');

    useEffect(() => {
        localStorage.setItem('fortune_history', JSON.stringify(history));
    }, [history]);

    const [confirmDelete, setConfirmDelete] = useState(false);

    const handleClearClick = () => {
        setConfirmDelete(true);
    };

    const confirmClear = () => {
        setHistory([]);
        setConfirmDelete(false);
        // Clear local storage daily limit too if they want a full reset? 
        // Usually history clear just clears the list, not the daily limit. 
        // Let's keep daily limit to prevent abuse, just clear the "History" list.
    };

    const cancelClear = () => {
        setConfirmDelete(false);
    };

    // ... inside return ...

    // ... (modal logic) ...

    {/* History Modal - Portaled to escape transform stacking context */ }
    {
        showHistory && createPortal(
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
                <div className={cn(
                    "w-full max-w-md max-h-[80vh] flex flex-col overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200",
                    theme === 'cyber'
                        ? "bg-gray-900 rounded-2xl border border-gray-700"
                        : "bg-[#1a1a1a] border-2 border-[#D8000C] transform -skew-x-2"
                )}>
                    {!confirmDelete ? (
                        <>
                            <div className={cn(
                                "flex items-center justify-between p-6 border-b shrink-0",
                                theme === 'cyber' ? "border-gray-800" : "border-[#D8000C] bg-red-900/10"
                            )}>
                                <h3 className={cn(
                                    "text-xl font-bold",
                                    theme === 'cyber' ? "text-white" : "text-white font-black uppercase"
                                )}>Fortune History</h3>
                                <div className="flex gap-2">
                                    <button onClick={handleClearClick} className="text-red-500 hover:text-red-400 p-2 transition-colors" title="Clear History">
                                        <RefreshCw size={18} />
                                    </button>
                                    <button onClick={() => setShowHistory(false)} className={cn(theme === 'cyber' ? "text-gray-400 hover:text-white" : "text-white")}>
                                        <RefreshCw size={18} className="rotate-45" />
                                    </button>
                                </div>
                            </div>

                            <div className="overflow-y-auto p-4 space-y-3 flex-1">
                                {history.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center h-48 text-gray-500">
                                        <SearchX size={48} className="mb-2 opacity-50" />
                                        <p>No history yet.</p>
                                    </div>
                                ) : (
                                    history.map(item => (
                                        <div key={item.id} className={cn(
                                            "p-3 flex items-center justify-between transition-all",
                                            theme === 'cyber'
                                                ? "bg-gray-800/50 rounded-lg border border-gray-700"
                                                : "bg-black border border-gray-800 transform skew-x-2"
                                        )}>
                                            <div className="text-left">
                                                <div className="font-bold text-sm text-gray-300">{item.name}</div>
                                                <div className="text-xs text-gray-500">{new Date(item.timestamp).toLocaleString()}</div>
                                            </div>
                                            <div className={cn(
                                                "font-black text-lg",
                                                (FORTUNES.find(f => f.key === item.result)?.cyberColor || "text-white").replace('text-', theme === 'cyber' ? 'text-' : 'text-')
                                            )}>
                                                {item.result}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </>
                    ) : (
                        <div className="p-8 flex flex-col items-center justify-center text-center h-full min-h-[300px]">
                            <AlertTriangle size={64} className={cn(
                                "mb-6 animate-pulse",
                                theme === 'cyber' ? "text-red-500" : "text-[#D8000C]"
                            )} />
                            <h3 className={cn(
                                "text-2xl font-black mb-4",
                                theme === 'cyber' ? "text-white" : "text-white uppercase italic transform -skew-x-6"
                            )}>
                                {theme === 'cyber' ? "SYSTEM PURGE?" : "DELETE MEMORIES?"}
                            </h3>
                            <p className="text-gray-400 mb-8 max-w-xs">
                                {t('fortune.confirmClear') || "Are you sure you want to delete all history? This action cannot be undone."}
                            </p>
                            <div className="flex gap-4 w-full justify-center">
                                <button
                                    onClick={cancelClear}
                                    className={cn(
                                        "px-6 py-2 rounded-lg font-bold transition-all",
                                        theme === 'cyber'
                                            ? "bg-gray-800 text-gray-300 hover:bg-gray-700"
                                            : "bg-[#333] text-white border border-gray-500 hover:bg-gray-700 transform -skew-x-6"
                                    )}
                                >
                                    CANCEL
                                </button>
                                <button
                                    onClick={confirmClear}
                                    className={cn(
                                        "px-6 py-2 rounded-lg font-bold transition-all",
                                        theme === 'cyber'
                                            ? "bg-red-500/20 text-red-400 border border-red-500/50 hover:bg-red-500 hover:text-white"
                                            : "bg-[#D8000C] text-white border border-[#D8000C] hover:bg-red-700 transform -skew-x-6"
                                    )}
                                >
                                    CONFIRM
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>,
            document.body
        )
    }

    const [hasPlayedToday, setHasPlayedToday] = useState(false);

    useEffect(() => {
        // Load username
        const savedName = localStorage.getItem('username');
        if (savedName) setUsername(savedName);

        // Check daily limit
        const lastPlayed = localStorage.getItem('fortune_last_played');
        if (lastPlayed) {
            const lastDate = new Date(lastPlayed).toDateString();
            const today = new Date().toDateString();
            if (lastDate === today) {
                setHasPlayedToday(true);
                // Optionally load the last result to show them
                const lastResult = localStorage.getItem('fortune_last_result');
                if (lastResult) {
                    setFortune(JSON.parse(lastResult));
                }
            }
        }
    }, []);

    const triggerEffect = (fortuneKey) => {
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };
        const randomInRange = (min, max) => Math.random() * (max - min) + min;

        // Colors based on theme
        const neonColors = ['#22d3ee', '#a855f7', '#f472b6', '#fbbf24']; // Cyan, Purple, Pink, Yellow
        const mangaColors = ['#D8000C', '#000000', '#FFFFFF']; // Persona Red, Black, White
        const activeColors = theme === 'cyber' ? neonColors : mangaColors;

        switch (fortuneKey) {
            case 'LEGENDARY':
                // Fireworks effect
                const duration = 1500;
                const animationEnd = Date.now() + duration;
                const interval = setInterval(function () {
                    const timeLeft = animationEnd - Date.now();
                    if (timeLeft <= 0) return clearInterval(interval);
                    const particleCount = 50 * (timeLeft / duration);
                    confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }, colors: activeColors });
                    confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }, colors: activeColors });
                }, 250);
                break;

            case 'GREAT':
            case 'GOOD':
                // Standard celebration
                confetti({
                    particleCount: 100,
                    spread: 70,
                    origin: { y: 0.6 },
                    colors: activeColors,
                    shapes: theme === 'manga' ? ['circle'] : ['square']
                });
                break;

            case 'OKAY':
                // Subtle pop
                confetti({
                    particleCount: 30,
                    spread: 40,
                    startVelocity: 20,
                    origin: { y: 0.7 },
                    colors: ['#9ca3af', '#d1d5db'], // Grays
                    scalar: 0.8
                });
                break;

            case 'BAD':
                // Falling "Gloom" / Rain
                const end = Date.now() + 1000;
                (function frame() {
                    confetti({
                        particleCount: 5,
                        angle: 90, // straight down
                        spread: 10,
                        startVelocity: 15,
                        origin: { x: Math.random(), y: 0 }, // Top of screen
                        colors: ['#ef4444', '#1f2937'], // Red/Dark
                        gravity: 2,
                        drift: 0,
                        ticks: 100
                    });
                    if (Date.now() < end) requestAnimationFrame(frame);
                }());
                break;

            case 'TERRIBLE':
                // Explosion + Shake
                confetti({
                    particleCount: 50,
                    spread: 120,
                    origin: { y: 0.6 },
                    colors: ['#ef4444', '#000000'], // Red/Black
                    startVelocity: 45,
                    scalar: 1.2,
                    shapes: ['square']
                });
                break;
        }
    };

    const predict = () => {
        if (hasPlayedToday) return;

        let currentName = username.trim();
        if (!currentName) {
            currentName = 'Anonymous';
            setUsername(currentName);
        }
        // Save username globally
        localStorage.setItem('username', currentName);

        setLoading(true);
        setFortune(null);
        setDisplayFortune(null);

        // Animation Loop
        let interval;
        let counter = 0;
        const maxCount = 20;

        interval = setInterval(() => {
            const randomIndex = Math.floor(Math.random() * FORTUNES.length);
            const randomFortune = FORTUNES[randomIndex];

            const levelText = t(`fortune.levels.${randomFortune.key}`);

            setDisplayFortune({
                level: theme === 'cyber' ? generateGlitchText(levelText) : levelText,
                message: theme === 'cyber' ? t('fortune.decoding') : "...",
                cyberColor: randomFortune.cyberColor,
                mangaColor: randomFortune.mangaColor
            });

            counter++;
            if (counter >= maxCount) {
                clearInterval(interval);
                const finalIndex = Math.floor(Math.random() * FORTUNES.length);
                const finalFortune = FORTUNES[finalIndex];
                setFortune(finalFortune);
                setLoading(false);
                setHasPlayedToday(true);

                // Save to history & Daily Limit
                const now = new Date();
                const newEntry = {
                    id: Date.now(),
                    name: currentName,
                    result: finalFortune.key,
                    category: category,
                    timestamp: now.toISOString()
                };
                setHistory(prev => [newEntry, ...prev]);
                localStorage.setItem('fortune_last_played', now.toISOString());
                localStorage.setItem('fortune_last_result', JSON.stringify(finalFortune));

                // Trigger Effect
                triggerEffect(finalFortune.key);
            }
        }, 100);
    };

    const generateGlitchText = (text) => {
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&";
        return text.split('').map(() => chars[Math.floor(Math.random() * chars.length)]).join('');
    };

    return (
        <div className="min-h-screen pt-24 px-4 flex flex-col items-center justify-center max-w-4xl mx-auto text-center pb-20 relative">

            {/* History Toggle Button */}
            <button
                onClick={() => {
                    console.log("History button clicked");
                    setShowHistory(true);
                }}
                className={cn(
                    "absolute top-28 right-4 p-2 rounded-full transition-all z-50 cursor-pointer", // Increased z-index to 50
                    theme === 'cyber'
                        ? "bg-gray-800 text-cyan-400 hover:bg-gray-700 hover:shadow-[0_0_15px_rgba(34,211,238,0.4)]"
                        : "bg-black text-[#D8000C] border border-[#D8000C] hover:bg-[#D8000C] hover:text-white"
                )}
                style={{ isolate: 'isolate' }}
            >
                <div className="flex items-center gap-2 px-2">
                    <RefreshCw size={20} />
                    <span className="text-sm font-bold">History</span>
                </div>
            </button>



            <div className={cn(
                "mb-8 transition-all duration-300",
                theme === 'cyber' ? "text-cyan-400" : "text-[#D8000C] drop-shadow-[2px_2px_0px_white]"
            )}>
                {theme === 'cyber' ? <Zap size={64} className="animate-pulse mx-auto" /> : <Sparkles size={64} className="mx-auto transform rotate-12" />}
            </div>

            <h1 className={cn(
                "text-5xl md:text-7xl font-black mb-8 transition-colors",
                theme === 'cyber'
                    ? "text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500"
                    : "text-white font-black italic tracking-tighter transform -skew-x-6 drop-shadow-[4px_4px_0px_#D8000C]"
            )}>
                {t('fortune.title')}
            </h1>

            <div className={cn(
                "w-full max-w-xl p-12 min-h-[300px] flex flex-col items-center justify-center relative overflow-hidden transition-all duration-500",
                theme === 'cyber'
                    ? "bg-gray-900/50 border border-gray-700 rounded-3xl backdrop-blur-sm"
                    : "bg-black border-[3px] border-[#D8000C] transform -skew-x-2 shadow-[10px_10px_0px_#D8000C] relative outline outline-2 outline-white/20"
            )}>
                {/* Cyber Grid Background */}
                {theme === 'cyber' && (
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,255,0.05)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
                )}

                {/* Category Selector */}
                <div className={cn("relative z-10 w-full flex flex-col items-center", theme !== 'cyber' && "transform skew-x-2")}>
                    {!loading && !fortune && !hasPlayedToday && (
                        <>
                            {/* Name Input */}
                            <div className="mb-8 w-full max-w-xs">
                                <label className={cn(
                                    "block text-xs font-bold uppercase tracking-wider mb-2",
                                    theme === 'cyber' ? "text-gray-400" : "text-gray-400"
                                )}>Your Name</label>
                                <input
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="Enter your name..."
                                    className={cn(
                                        "w-full px-4 py-3 text-center font-bold transition-all outline-none",
                                        theme === 'cyber'
                                            ? "bg-gray-800/80 border border-gray-600 rounded-lg text-white focus:border-cyan-500 focus:shadow-[0_0_15px_rgba(34,211,238,0.2)]"
                                            : "bg-[#111] border-2 border-gray-700 text-white focus:border-[#D8000C] focus:shadow-[4px_4px_0px_#D8000C] transform -skew-x-6"
                                    )}
                                />
                            </div>

                            <div className="relative z-10 flex flex-wrap justify-center gap-4 mb-12">
                                {[
                                    { id: 'coding', icon: <Code size={20} /> },
                                    { id: 'gacha', icon: <Gamepad2 size={20} /> },
                                    { id: 'daily', icon: <Sun size={20} /> }
                                ].map((cat) => (
                                    <button
                                        key={cat.id}
                                        onClick={() => setCategory(cat.id)}
                                        className={cn(
                                            "flex items-center gap-3 px-6 py-3 rounded-xl font-bold transition-all duration-300 transform",
                                            category === cat.id
                                                ? theme === 'cyber'
                                                    ? "bg-cyan-500/10 border-2 border-cyan-400 text-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.3)] scale-105"
                                                    : "bg-[#D8000C] text-white border-2 border-white translate-y-[-4px] shadow-[4px_4px_0px_black] -skew-x-6"
                                                : theme === 'cyber'
                                                    ? "bg-gray-900/50 border-2 border-gray-700 text-gray-500 hover:border-cyan-400/50 hover:text-cyan-400/70"
                                                    : "bg-black border-2 border-[#333] text-gray-400 hover:border-[#D8000C] hover:text-[#D8000C] hover:translate-y-[-2px] hover:-skew-x-6"
                                        )}
                                    >
                                        {cat.icon}
                                        <span className="uppercase tracking-wide">{t(`fortune.categories.${cat.id}`)}</span>
                                    </button>
                                ))}
                            </div>
                        </>
                    )}

                    {loading ? (
                        <div className="flex flex-col items-center gap-4 z-10 w-full">
                            {/* Animation Display */}
                            <h2 className={cn(
                                "text-4xl md:text-6xl font-black mb-4 tracking-wider transition-all duration-75",
                                theme === 'cyber' ? "text-cyan-400 font-mono glitch-effect" : "text-white italic tracking-widest transform -skew-x-6"
                            )}>
                                {displayFortune ? displayFortune.level : "..."}
                            </h2>
                            <p className={cn(
                                "font-mono text-xl",
                                theme === 'cyber' ? "text-cyan-500/70" : "text-[#D8000C] font-bold uppercase tracking-[0.2em]"
                            )}>
                                {theme === 'cyber' ? t('fortune.decoding') : t('fortune.shuffling')}
                            </p>
                        </div>
                    ) : fortune ? (
                        <div className="z-10 animate-in zoom-in duration-300">
                            <h2 className={cn(
                                "text-4xl md:text-6xl font-black mb-4 tracking-wider",
                                theme === 'cyber' ? fortune.cyberColor : cn(fortune.mangaColor, "italic transform -skew-x-6")
                            )}>
                                {t(`fortune.levels.${fortune.key}`)}
                            </h2>
                            <p className={cn(
                                "text-xl md:text-2xl font-medium",
                                theme === 'cyber' ? "text-gray-300 font-mono" : "text-white font-bold"
                            )}>
                                {t(`fortune.${category}.${fortune.key}`)}
                            </p>
                            {fortune.key === 'TERRIBLE' && theme === 'manga' && (
                                <Skull size={48} className="mx-auto mt-6 text-black animate-bounce" />
                            )}
                            {!hasPlayedToday && (
                                <button
                                    onClick={predict}
                                    className={cn(
                                        "mt-8 px-8 py-3 text-lg font-bold transition-all duration-300 uppercase tracking-wider transform",
                                        theme === 'cyber'
                                            ? "border border-cyan-400/50 text-cyan-400 hover:bg-cyan-400 hover:text-black hover:shadow-[0_0_20px_rgba(34,211,238,0.5)] rounded-lg"
                                            : "bg-black text-white border-2 border-[#D8000C] shadow-[4px_4px_0px_#D8000C] hover:bg-[#D8000C] hover:text-white -skew-x-6 hover:-translate-y-1"
                                    )}
                                >
                                    {t('fortune.tryAgain')}
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="z-10">
                            <p className={cn(
                                "text-xl mb-8",
                                theme === 'cyber' ? "text-gray-400" : "text-white/80 font-bold tracking-wide"
                            )}>
                                {t('fortune.ready')}
                            </p>
                            <button
                                onClick={predict}
                                className={cn(
                                    "px-8 py-4 text-xl font-bold transition-all duration-300 transform hover:scale-105 active:scale-95",
                                    theme === 'cyber'
                                        ? "bg-cyan-500 text-gray-900 rounded-xl hover:bg-cyan-400 hover:shadow-[0_0_30px_rgba(34,211,238,0.5)]"
                                        : "bg-[#D8000C] text-white border-2 border-white shadow-[4px_4px_0px_white] -skew-x-6 hover:bg-white hover:text-[#D8000C] hover:border-[#D8000C]"
                                )}
                            >
                                {theme === 'cyber' ? t('fortune.scan') : t('fortune.draw')}
                            </button>
                        </div>
                    )}

                    {hasPlayedToday && fortune && (
                        <div className="z-10 mt-8">
                            <p className={cn(
                                "text-sm font-bold opacity-70",
                                theme === 'cyber' ? "text-cyan-400" : "text-white"
                            )}>
                                {t('fortune.comeBackTomorrow') || "You have reached your daily limit. Come back tomorrow!"}
                            </p>
                        </div>
                    )}
                </div>
            </div>

        </div>
    );
};

export default Fortune;
