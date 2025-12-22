import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Home, Heart, Briefcase, Sun, Moon, Sparkles, Gamepad2, History, User, Menu, X, BookOpen, Image, Smartphone, ChevronDown, ExternalLink } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

import { cn } from '../utils/cn';

const Navbar = () => {
    const { theme, toggleTheme } = useTheme();
    const { language, toggleLanguage, t } = useLanguage();
    const location = useLocation();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const isActive = (path) => location.pathname === path;

    const mainNavItems = [
        { path: '/', label: t('nav.home'), icon: Home },
        { path: '/favorites', label: t('nav.favorites'), icon: Heart },
        { path: '/portfolio', label: t('nav.portfolio'), icon: Briefcase },
        { path: '/timeline', label: t('nav.timeline') || 'Timeline', icon: History },
    ];

    const gameNavItems = [
        { path: '/games', label: t('nav.games') || 'Games', icon: Gamepad2 },
        { path: '/fortune', label: t('nav.fortune'), icon: Sparkles },
    ];

    const externalLinks = [
        { name: 'Nekopost', url: 'https://www.nekopost.net/', icon: BookOpen, color: 'text-yellow-500' },
        { name: 'Manga Plus', url: 'https://mangaplus.shueisha.co.jp/', icon: Image, color: 'text-red-500' },
        { name: 'Webtoon', url: 'https://www.webtoons.com/', icon: Smartphone, color: 'text-green-500' }
    ];

    const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

    return (
        <nav className={cn(
            "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
            theme === 'cyber'
                ? "bg-slate-900/80 backdrop-blur-md border-b border-cyan-500/20 shadow-[0_4px_20px_-10px_rgba(6,182,212,0.3)]"
                : "bg-[#111] border-b-2 border-[#D8000C] shadow-lg"
        )}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-20">
                    <Link to="/" className="flex items-center gap-3 group z-50">
                        <div className={cn(
                            "w-12 h-12 flex items-center justify-center transition-all duration-300 overflow-hidden",
                            theme === 'cyber' ? "rounded-xl group-hover:shadow-[0_0_20px_rgba(6,182,212,0.6)] ring-2 ring-cyan-500/50" : "transform -skew-x-12 border-2 border-[#D8000C] group-hover:rotate-12 bg-black"
                        )}>
                            <div className="w-full h-full bg-cyan-500/20 flex items-center justify-center text-xs font-bold text-cyan-400">
                                OT
                            </div>
                        </div>
                        <span className={cn(
                            "font-bold text-xl tracking-tight transition-colors",
                            theme === 'cyber' ? "text-white" : "text-white font-black tracking-tighter text-2xl skew-x-[-5deg]"
                        )}>
                            OATTAOman
                        </span>
                    </Link>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center gap-8">
                        {mainNavItems.map((item) => (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={cn(
                                    "flex items-center gap-2 font-medium transition-all duration-300 relative py-2",
                                    isActive(item.path)
                                        ? (theme === 'cyber' ? "text-cyan-400" : "text-white bg-[#D8000C] transform -skew-x-12 px-3 py-1 shadow-[4px_4px_0px_white]")
                                        : (theme === 'cyber' ? "text-gray-400 hover:text-white" : "text-gray-400 hover:text-black hover:bg-white hover:-skew-x-12 hover:px-3 hover:py-1 hover:shadow-[4px_4px_0px_#D8000C]"),
                                    theme === 'persona' && "font-black uppercase tracking-tighter"
                                )}
                            >
                                <item.icon size={18} className={cn(theme === 'persona' && "hidden")} />
                                <span>{item.label}</span>
                                {isActive(item.path) && theme === 'persona' && (
                                    <div className="absolute -bottom-2 left-0 right-0 h-1 bg-white transform skew-x-12" />
                                )}
                            </Link>
                        ))}

                        {/* Entertainment Dropdown (Games + Links) */}
                        <div className="relative group">
                            <button className={cn(
                                "flex items-center gap-2 font-medium transition-all duration-300 py-2",
                                gameNavItems.some(item => isActive(item.path))
                                    ? (theme === 'cyber' ? "text-cyan-400" : "text-white bg-[#D8000C] transform -skew-x-12 px-3 py-1 shadow-[4px_4px_0px_white]")
                                    : (theme === 'cyber' ? "text-gray-400 hover:text-white" : "text-gray-400 hover:text-black hover:bg-white hover:-skew-x-12 hover:px-3 hover:py-1"),
                                theme === 'persona' && "font-black uppercase tracking-tighter"
                            )}>
                                <Gamepad2 size={18} className={cn(theme === 'persona' && "hidden")} />
                                <span>{t('nav.games') || 'Games'}</span>
                                <ChevronDown size={14} className="transition-transform group-hover:rotate-180" />
                            </button>

                            {/* Dropdown Content */}
                            <div className={cn(
                                "absolute top-full right-0 w-56 p-2 rounded-xl transition-all duration-300 opacity-0 translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto z-[60]",
                                theme === 'cyber'
                                    ? "bg-slate-900 border border-slate-700 shadow-xl"
                                    : "bg-black border-2 border-[#D8000C] shadow-[8px_8px_0px_white]"
                            )}>
                                {/* Internal Section */}
                                <div className="mb-2">
                                    <p className={cn("text-[10px] uppercase font-bold px-3 py-1 mb-1 opacity-50", theme === 'cyber' ? "text-cyan-400" : "text-white")}>Internal</p>
                                    {gameNavItems.map((item) => (
                                        <Link
                                            key={item.path}
                                            to={item.path}
                                            className={cn(
                                                "flex items-center gap-3 p-2.5 rounded-lg transition-all mb-1 last:mb-0 group/item",
                                                isActive(item.path)
                                                    ? (theme === 'cyber' ? "bg-cyan-500/10 text-cyan-400" : "bg-[#D8000C] text-black -skew-x-6")
                                                    : (theme === 'cyber'
                                                        ? "hover:bg-slate-800 text-slate-300 hover:text-white"
                                                        : "text-white hover:bg-white hover:text-black hover:-skew-x-6")
                                            )}
                                        >
                                            <item.icon size={16} />
                                            <span className={cn("text-sm", theme === 'persona' && "font-black uppercase leading-none")}>{item.label}</span>
                                        </Link>
                                    ))}
                                </div>

                                {/* External LINKS Section */}
                                <div className={cn("pt-2 border-t", theme === 'cyber' ? "border-slate-800" : "border-white/10")}>
                                    <p className={cn("text-[10px] uppercase font-bold px-3 py-1 mb-1 opacity-50", theme === 'cyber' ? "text-cyan-400" : "text-white")}>Links</p>
                                    {externalLinks.map((link) => (
                                        <a
                                            key={link.name}
                                            href={link.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={cn(
                                                "flex items-center gap-3 p-2.5 rounded-lg transition-all mb-1 last:mb-0 group/link",
                                                theme === 'cyber'
                                                    ? "hover:bg-slate-800 text-slate-300 hover:text-white"
                                                    : "text-white hover:bg-[#D8000C] hover:text-black hover:-skew-x-6"
                                            )}
                                        >
                                            <link.icon size={16} className={cn(link.color, theme === 'persona' && "text-white")} />
                                            <span className={cn("text-sm", theme === 'persona' && "font-black uppercase leading-none")}>{link.name}</span>
                                            <ExternalLink size={12} className="ml-auto opacity-0 group-hover/link:opacity-100 transition-opacity" />
                                        </a>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 md:gap-4 z-50">
                        <button
                            onClick={toggleLanguage}
                            className={cn(
                                "px-3 py-1.5 text-xs font-bold transition-all duration-300 uppercase",
                                theme === 'cyber'
                                    ? "bg-slate-800 text-cyan-400 hover:bg-slate-700 rounded-lg border border-slate-700 hover:border-cyan-500/50"
                                    : "bg-black border border-[#D8000C] text-[#D8000C] hover:bg-[#D8000C] hover:text-black -skew-x-12"
                            )}
                            title={t('nav.toggleLang')}
                        >
                            {language === 'en' ? 'TH' : 'EN'}
                        </button>

                        <button
                            onClick={toggleTheme}
                            className={cn(
                                "p-2 transition-all duration-300",
                                theme === 'cyber'
                                    ? "bg-slate-800 text-cyan-400 hover:bg-slate-700 rounded-lg hover:shadow-[0_0_15px_rgba(6,182,212,0.4)]"
                                    : "bg-black border border-[#D8000C] text-[#D8000C] hover:bg-[#D8000C] hover:text-black -skew-x-12"
                            )}
                            title={t('nav.toggleTheme')}
                        >
                            {theme === 'cyber' ? <Sun size={20} /> : <Moon size={20} className={cn(theme === 'persona' && "transform skew-x-12")} />}
                        </button>

                        {/* Mobile Menu Button */}
                        <button
                            onClick={toggleMenu}
                            className={cn(
                                "md:hidden p-2 transition-all duration-300",
                                theme === 'cyber'
                                    ? "text-cyan-400 hover:bg-slate-800 rounded-lg"
                                    : "text-[#D8000C] border border-[#D8000C] bg-black -skew-x-12"
                            )}
                        >
                            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu Overlay */}
            <div className={cn(
                "fixed inset-0 top-20 z-40 md:hidden transition-all duration-300 ease-in-out transform",
                isMenuOpen ? "translate-x-0 opacity-100" : "translate-x-full opacity-0 pointer-events-none",
                theme === 'cyber'
                    ? "bg-slate-900/95 backdrop-blur-xl border-t border-cyan-500/20"
                    : "bg-[#111] border-t-2 border-[#D8000C]"
            )}>
                <div className="flex flex-col p-6 space-y-4 max-h-[calc(100vh-5rem)] overflow-y-auto text-white">
                    {[...mainNavItems, ...gameNavItems].map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            onClick={() => setIsMenuOpen(false)}
                            className={cn(
                                "flex items-center gap-4 text-xl font-bold py-4 px-4 transition-all duration-300 border-b border-white/5",
                                isActive(item.path)
                                    ? (theme === 'cyber' ? "text-cyan-400 bg-cyan-950/30 border-l-4 border-l-cyan-400" : "text-black bg-white -skew-x-6 border-l-8 border-l-[#D8000C]")
                                    : (theme === 'cyber' ? "text-slate-400 hover:text-white" : "text-gray-400 hover:text-[#D8000C] hover:pl-8"),
                                theme === 'persona' && "font-black uppercase tracking-tighter"
                            )}
                        >
                            <item.icon size={24} />
                            <span>{item.label}</span>
                        </Link>
                    ))}

                    <div className="border-t border-gray-700 my-4 pt-4">
                        <p className={cn("text-sm font-bold mb-4 ml-4 uppercase", theme === 'cyber' ? "text-slate-500" : "text-[#D8000C]")}>Quick Links</p>
                        {externalLinks.map((link) => (
                            <a
                                key={link.name}
                                href={link.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={cn(
                                    "flex items-center gap-4 text-lg font-bold py-3 px-4 transition-all duration-300",
                                    theme === 'cyber' ? "text-slate-400 hover:text-cyan-400 hover:pl-6" : "text-gray-400 hover:text-[#D8000C] hover:pl-8 -skew-x-6"
                                )}
                            >
                                <link.icon size={20} />
                                <span>{link.name}</span>
                                <ExternalLink size={16} className="ml-auto opacity-50" />
                            </a>
                        ))}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
