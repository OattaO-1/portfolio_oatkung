import { ExternalLink, BookOpen, Image, Smartphone } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { cn } from '../utils/cn';

const QuickLinks = () => {
    const { theme } = useTheme();

    const links = [
        {
            name: 'Nekopost',
            url: 'https://www.nekopost.net/',
            icon: BookOpen,
            color: '#f59e0b', // Amber/Orange
            desc: 'Read Manga'
        },
        {
            name: 'Manga Plus',
            url: 'https://mangaplus.shueisha.co.jp/',
            icon: Image,
            color: '#ef4444', // Red
            desc: 'Official Shueisha'
        },
        {
            name: 'Webtoon',
            url: 'https://www.webtoons.com/',
            icon: Smartphone,
            color: '#00dc64', // Green
            desc: 'Scroll Comics'
        }
    ];

    return (
        <div className="w-full mt-8 z-20 relative">
            {/* Section Title */}
            <div className="text-center mb-8">
                <h2 className={cn(
                    "text-2xl font-bold uppercase tracking-widest",
                    theme === 'cyber'
                        ? "text-cyan-400 drop-shadow-[0_0_10px_rgba(34,211,238,0.5)]"
                        : "text-white bg-black inline-block px-4 py-1 transform -skew-x-12 border-2 border-[#D8000C]"
                )}>
                    Quick Access
                </h2>
            </div>

            <div className="flex flex-wrap justify-center gap-6">
                {links.map((link) => (
                    <a
                        key={link.name}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(
                            "group relative flex items-center gap-4 px-6 py-4 transition-all duration-300 min-w-[200px] overflow-hidden",
                            theme === 'cyber'
                                ? "bg-slate-900/60 border border-slate-700 rounded-lg hover:border-cyan-400 hover:shadow-[0_0_20px_rgba(6,182,212,0.3)] backdrop-blur-sm"
                                : "bg-white text-black border-4 border-black hover:-translate-y-1 hover:shadow-[8px_8px_0px_#D8000C] transform -skew-x-6"
                        )}
                    >
                        {/* Hover Effect Background */}
                        {theme === 'cyber' && (
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-400/10 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-700" />
                        )}

                        <div className={cn(
                            "p-3 rounded-full flex-shrink-0 transition-colors",
                            theme === 'cyber'
                                ? "bg-slate-800 text-cyan-400 group-hover:bg-cyan-400 group-hover:text-black"
                                : "bg-black text-white group-hover:bg-[#D8000C]"
                        )}>
                            <link.icon size={24} />
                        </div>

                        <div className="flex flex-col">
                            <span className={cn(
                                "font-black text-lg leading-tight uppercase",
                                theme === 'cyber' ? "text-slate-200" : "text-black"
                            )}>
                                {link.name}
                            </span>
                            <span className={cn(
                                "text-xs font-bold",
                                theme === 'cyber' ? "text-slate-500 group-hover:text-cyan-300" : "text-gray-500 group-hover:text-[#D8000C]"
                            )}>
                                {link.desc}
                            </span>
                        </div>

                        <ExternalLink size={16} className={cn(
                            "absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity",
                            theme === 'cyber' ? "text-cyan-500" : "text-[#D8000C]"
                        )} />
                    </a>
                ))}
            </div>
        </div>
    );
};

export default QuickLinks;
