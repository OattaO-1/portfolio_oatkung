import { useState, useEffect } from 'react';
import { Power, ArrowRight, Terminal, Sparkles } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { cn } from '../utils/cn';

const Welcome = ({ onEnter }) => {
    const { theme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const [isExiting, setIsExiting] = useState(false);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

    useEffect(() => {
        setMounted(true);

        const handleMouseMove = (e) => {
            const x = (e.clientX / window.innerWidth - 0.5) * 2; // -1 to 1
            const y = (e.clientY / window.innerHeight - 0.5) * 2; // -1 to 1
            setMousePos({ x, y });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    const handleEnter = () => {
        setIsExiting(true);
        setTimeout(() => {
            onEnter();
        }, 800);
    };

    // Cyber Theme Content
    const CyberWelcome = () => (
        <div className={cn(
            "relative flex flex-col items-center justify-center h-full w-full text-center z-10 transition-all duration-[800ms] ease-in-out",
            isExiting && "opacity-0 scale-150 blur-xl"
        )}>
            <div className="flex flex-col items-center z-10">
                <h1 className="text-4xl md:text-6xl font-mono font-bold text-cyan-400 mb-4 animate-pulse uppercase tracking-widest">
                    System Initialized
                </h1>
                <p className="text-cyan-200/70 font-mono mb-8 text-sm md:text-lg animate-[pulse_3s_ease-in-out_infinite]">
                    [ ESTABLISHING SECURE CONNECTION ]
                </p>

                <button
                    onClick={handleEnter}
                    className="group relative px-8 py-4 bg-transparent overflow-hidden rounded-md transition-all duration-300 hover:shadow-[0_0_30px_rgba(34,211,238,0.5)] border border-cyan-500/50 hover:border-cyan-400"
                >
                    <div className="absolute inset-0 w-0 bg-cyan-500/20 transition-all duration-[250ms] ease-out group-hover:w-full opacity-50" />
                    <div className="relative flex items-center gap-3">
                        <Terminal size={20} className="text-cyan-400 group-hover:text-white transition-colors" />
                        <span className="font-mono text-cyan-400 group-hover:text-white transition-colors tracking-wider">
                            ACCESS SYSTEM
                        </span>
                    </div>
                </button>
            </div>

            {/* Decorative Grid Parallax - Enhanced */}
            <div
                className="absolute inset-0 bg-[linear-gradient(rgba(0,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,255,0.03)_1px,transparent_1px)] bg-[size:50px_50px] pointer-events-none transition-transform duration-100 ease-out"
                style={{ transform: `translate(${mousePos.x * 40}px, ${mousePos.y * 40}px) perspective(1000px) rotateX(${mousePos.y * 5}deg) rotateY(${mousePos.x * 5}deg)` }}
            />
        </div>
    );

    // Persona Theme Content
    const PersonaWelcome = () => (
        <div className={cn(
            "relative flex flex-col items-center justify-center h-full w-full text-center z-10 bg-[#1a1a1a] transition-all duration-[800ms] ease-in-out overflow-hidden pb-20",
            isExiting && "translate-x-full rotate-12 opacity-0"
        )}>
            {/* Persona Background Pattern */}
            <div className="absolute inset-0 pointer-events-none z-0">
                <div className="absolute inset-0 opacity-20 persona-bg-pattern animate-[pulse_8s_ease-in-out_infinite]" />
                {/* Red Slash Background Element */}
                <div className="absolute top-0 right-0 w-[800px] h-full bg-[#D8000C] opacity-20 transform -skew-x-[20deg] translate-x-1/2" />
            </div>

            <div
                className="relative p-12 z-10 transform transition-all duration-300 hover:scale-[1.02]"
                style={{
                    transform: `translate(${mousePos.x * -5}px, ${mousePos.y * -5}px)`
                }}
            >
                {/* Jagged Container */}
                <div className="absolute inset-0 border-4 border-[#D8000C] bg-black transform skew-x-[-5deg] shadow-[10px_10px_0px_#D8000C]" />

                <div className="relative z-20 flex flex-col items-center">
                    <h1 className="text-6xl md:text-8xl font-black text-white italic tracking-tighter uppercase relative transform -skew-x-[10deg] mb-2 drop-shadow-[5px_5px_0px_#D8000C]">
                        Chapter 1
                        <Sparkles className="absolute -top-6 -right-12 w-12 h-12 text-white animate-spin-slow hidden md:block" />
                    </h1>
                    <p className="text-2xl md:text-3xl font-bold bg-white text-black inline-block px-6 py-2 transform skew-x-[-15deg] uppercase tracking-widest border-2 border-[#D8000C]">
                        The Awakening
                    </p>
                </div>
            </div>

            <button
                onClick={handleEnter}
                className="mt-20 group relative px-16 py-6 font-black uppercase tracking-[0.2em] text-xl transition-all z-10 hover:scale-105"
            >
                <div className="absolute inset-0 bg-[#D8000C] transform skew-x-[-15deg] border-2 border-white shadow-[5px_5px_0px_white] group-hover:bg-white group-hover:border-[#D8000C] transition-colors" />
                <span className="relative z-10 text-white group-hover:text-[#D8000C] flex items-center gap-3">
                    Start Reading
                    <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                </span>
            </button>
        </div>
    );

    return (
        <div className={cn(
            "fixed inset-0 z-50 transition-all duration-700 ease-in-out overflow-hidden",
            theme === 'cyber' ? "bg-slate-950" : "bg-black",
            mounted ? "opacity-100" : "opacity-0",
            isExiting && "pointer-events-none" // Prevent double clicks
        )}>
            {theme === 'cyber' ? <CyberWelcome /> : <PersonaWelcome />}
        </div>
    );
};

export default Welcome;
