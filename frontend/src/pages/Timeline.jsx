import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { cn } from '../utils/cn';
import { Calendar, GraduationCap, Briefcase, Code, Star, ChevronsRight } from 'lucide-react';

const EVENT_KEYS = [
    {
        year: '2016',
        key: 'primary',
        icon: Star,
        type: 'education'
    },
    {
        year: '2019',
        key: 'juniorHigh',
        icon: GraduationCap,
        type: 'education'
    },
    {
        year: '2021',
        key: 'seniorHigh',
        icon: Calendar,
        type: 'education'
    },
    {
        year: '2022',
        key: 'university',
        icon: Code,
        type: 'current'
    },
    {
        year: '2025',
        key: 'internship2025',
        icon: Briefcase,
        type: 'work'
    }
];

const Timeline = () => {
    const { theme } = useTheme();
    const { t } = useLanguage();

    const events = EVENT_KEYS.map(event => ({
        ...event,
        title: t(`timeline.events.${event.key}.title`),
        subtitle: t(`timeline.events.${event.key}.subtitle`),
        description: t(`timeline.events.${event.key}.description`)
    }));

    return (
        <div className={cn(
            "min-h-screen w-full pt-20 px-4 transition-colors duration-500",
            theme === 'cyber' ? "bg-slate-950 text-cyan-400" : "bg-[#1a1a1a] persona-bg-pattern text-white"
        )}>
            <div className="max-w-6xl mx-auto">
                <header className="mb-12 text-center">
                    <h1 className={cn(
                        "text-5xl font-bold mb-4 uppercase",
                        theme === 'cyber'
                            ? "text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-pink-500 tracking-widest drop-shadow-[0_0_10px_rgba(34,211,238,0.5)] font-mono"
                            : "font-black italic text-6xl md:text-8xl tracking-tighter transform -skew-x-6 text-white drop-shadow-[4px_4px_0px_#D8000C]"
                    )}>
                        {theme === 'cyber' ? t('timeline.cyberTitle') : t('timeline.title')}
                    </h1>
                    <p className={cn(
                        "text-xl opacity-80",
                        theme === 'cyber' ? "font-mono text-pink-400" : "font-bold text-[#D8000C] uppercase tracking-widest bg-black px-4 py-1 transform -skew-x-12 inline-block border border-white/20"
                    )}>
                        {theme === 'cyber' ? t('timeline.cyberSubtitle') : t('timeline.subtitle')}
                    </p>
                </header>

                {/* Cyber & Persona Layout: Vertical Log */}
                {theme !== 'manga' && (
                    <div className="relative max-w-4xl mx-auto pl-8 md:pl-0">
                        {/* Center Line */}
                        <div className={cn(
                            "absolute left-8 md:left-1/2 top-0 bottom-0 w-1",
                            theme === 'cyber' ? "bg-cyan-900 shadow-[0_0_15px_rgba(34,211,238,0.3)]" : "bg-[#D8000C] w-[2px] shadow-[0_0_5px_#D8000C]"
                        )}></div>

                        {events.map((event, index) => (
                            <div key={index} className={cn(
                                "relative mb-12 flex flex-col md:flex-row items-center gap-8 group",
                                index % 2 === 0 ? "md:flex-row-reverse" : ""
                            )}>
                                {/* Spacer for opposite side */}
                                <div className="hidden md:block w-1/2" />

                                {/* Icon Node */}
                                <div className={cn(
                                    "absolute left-8 md:left-1/2 -translate-x-1/2 w-12 h-12 flex items-center justify-center z-10 transition-all duration-300",
                                    theme === 'cyber'
                                        ? "bg-slate-900 border-2 border-cyan-500 rounded-full group-hover:scale-125 group-hover:shadow-[0_0_20px_rgba(34,211,238,0.8)] group-hover:border-pink-500"
                                        : "bg-black border-2 border-[#D8000C] transform rotate-45 group-hover:rotate-90 group-hover:bg-[#D8000C]"
                                )}>
                                    <event.icon size={20} className={cn(
                                        "transition-colors",
                                        theme === 'cyber' ? "text-cyan-400 group-hover:text-pink-400" : "text-white transform -rotate-45"
                                    )} />
                                </div>

                                {/* Content Card */}
                                <div className={cn(
                                    "w-full md:w-1/2 pl-12 md:pl-0",
                                    index % 2 === 0 ? "md:pr-12 md:text-right" : "md:pl-12 md:text-left"
                                )}>
                                    <div className={cn(
                                        "p-6 transition-all duration-300 group-hover:translate-x-2 relative overflow-hidden",
                                        theme === 'cyber'
                                            ? "bg-slate-900/50 border border-cyan-500/30 rounded-lg backdrop-blur-sm hover:border-pink-500/80 hover:bg-slate-800/80"
                                            : "bg-black border-l-4 border-[#D8000C] text-white shadow-[8px_8px_0px_#D00000] hover:bg-[#111] transform -skew-x-3"
                                    )}>
                                        <div className={cn(theme !== 'cyber' && "transform skew-x-3")}> {/* Counter-skew for text */}
                                            <span className={cn(
                                                "font-mono text-sm mb-2 block",
                                                theme === 'cyber' ? "text-pink-500" : "text-[#D8000C] font-black italic text-xl"
                                            )}> {event.year}</span>
                                            <h3 className={cn(
                                                "text-2xl font-bold mb-1 transition-colors",
                                                theme === 'cyber' ? "text-white group-hover:text-cyan-400" : "text-white uppercase tracking-tighter"
                                            )}>{event.title}</h3>
                                            <h4 className={cn(
                                                "font-mono text-sm mb-4 uppercase tracking-wider",
                                                theme === 'cyber' ? "text-cyan-600" : "text-gray-400"
                                            )}>{event.subtitle}</h4>
                                            <p className={cn(
                                                "text-sm leading-relaxed",
                                                theme === 'cyber' ? "text-slate-300 font-mono border-l-2 border-cyan-900 pl-4" : "text-gray-300 font-bold"
                                            )}>
                                                {event.description}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Manga Layout: Horizontal Scroll (Legacy/Fallback) */}
                {theme === 'manga' && (
                    <div className="flex overflow-x-auto pb-12 gap-8 snap-x snap-mandatory px-4 manga">
                        {events.map((event, index) => (
                            <div key={index} className="flex-none w-[85vw] sm:w-[350px] snap-center group perspective-1000">
                                <div className="relative h-[500px] bg-white border-4 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] hover:shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-2 transition-all duration-300 flex flex-col overflow-hidden">
                                    {/* Cover Image Placeholder pattern */}
                                    <div className="h-48 bg-black pattern-diagonal-lines-sm text-white flex items-center justify-center relative overflow-hidden">
                                        <div className="absolute inset-0 bg-white opacity-10 bg-[radial-gradient(circle,black_1px,transparent_1px)] [background-size:8px_8px]" />
                                        <event.icon size={80} className="relative z-10" />
                                        <div className="absolute bottom-2 right-2 bg-white text-black px-2 font-black border-2 border-black transform -rotate-3">
                                            VOL. {index + 1}
                                        </div>
                                    </div>

                                    {/* Content */}
                                    <div className="p-6 flex-1 flex flex-col relative">
                                        {/* Half-tone decoration */}
                                        <div className="absolute top-0 right-0 w-24 h-24 bg-[radial-gradient(circle,black_2px,transparent_2px)] [background-size:6px_6px] opacity-20 pointer-events-none" />

                                        <h2 className="font-['Bangers'] text-4xl mb-2 leading-none">{event.title}</h2>
                                        <div className="flex items-center gap-2 mb-4">
                                            <span className="bg-black text-white px-3 py-1 font-bold text-sm transform -skew-x-12">{event.year}</span>
                                            <span className="font-bold border-b-2 border-black">{event.subtitle}</span>
                                        </div>
                                        <p className="font-bold text-gray-600 leading-relaxed flex-1">
                                            {event.description}
                                        </p>

                                        <div className="mt-4 flex justify-end">
                                            <button className="flex items-center gap-2 font-black hover:underline group-hover:translate-x-2 transition-transform">
                                                {t('timeline.readChapter')} <ChevronsRight />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* "To Be Continued" Card */}
                        <div className="flex-none w-[350px] snap-center flex items-center justify-center">
                            <div className="text-center opacity-50">
                                <h3 className="font-['Bangers'] text-5xl mb-2">{t('timeline.toBeContinued')}</h3>
                                <p className="font-bold">{t('timeline.nextArc')}</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Timeline;
