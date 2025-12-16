import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import useGitHubRepos from '../hooks/useGitHubRepos';
import { Github, ExternalLink, ArrowUpRight, RefreshCw, Plus, X, Globe, Code, Trash2 } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { cn } from '../utils/cn';

const SUGGESTED_TAGS = ['React', 'Vue', 'Angular', 'Node.js', 'Python', 'TypeScript', 'Tailwind', 'Next.js', 'MongoDB', 'PostgreSQL', 'Three.js'];

const ProjectModal = ({ isOpen, onClose, onSave, theme, t }) => {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        html_url: '',
        language: '',
        isManual: true
    });
    const [tagInput, setTagInput] = useState('');

    const handleAddTag = (tag) => {
        if (!tag) return;
        const currentTags = formData.language ? formData.language.split(',').map(s => s.trim()) : [];
        if (!currentTags.includes(tag)) {
            setFormData({ ...formData, language: [...currentTags, tag].join(',') });
        }
        setTagInput('');
    };

    const handleRemoveTag = (tagToRemove) => {
        const currentTags = formData.language ? formData.language.split(',').map(s => s.trim()) : [];
        setFormData({ ...formData, language: currentTags.filter(tag => tag !== tagToRemove).join(',') });
    };

    const handleTagInputKeyDown = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleAddTag(tagInput.trim());
        }
    };

    if (!isOpen) return null;

    return createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]">
            <div className={cn(
                "relative w-full max-w-md p-6 shadow-2xl animate-[scaleIn_0.3s_ease-out]",
                theme === 'cyber'
                    ? "bg-gray-900 border border-cyan-500/30 rounded-2xl shadow-[0_0_50px_rgba(6,182,212,0.15)]"
                    : "bg-[#1a1a1a] border-2 border-[#D8000C] shadow-[8px_8px_0px_#D8000C] transform -skew-x-2"
            )}>
                <button
                    onClick={onClose}
                    className={cn(
                        "absolute top-4 right-4 p-2 transition-colors",
                        theme === 'cyber' ? "text-gray-400 hover:text-white" : "text-black hover:bg-black hover:text-white"
                    )}
                >
                    <X size={20} />
                </button>

                <h2 className={cn(
                    "text-2xl font-black mb-6 uppercase tracking-wider",
                    theme === 'cyber' ? "text-white" : "text-white font-black tracking-tighter text-3xl transform skew-x-[-10deg] drop-shadow-[2px_2px_0px_#D8000C]"
                )}>
                    {t('portfolio.addProject')}
                </h2>

                <form onSubmit={(e) => {
                    e.preventDefault();
                    onSave({ ...formData, id: 'manual_' + Date.now() });
                    onClose();
                }} className="space-y-4">
                    <div>
                        <label className={cn("block text-xs font-bold uppercase tracking-wider mb-2", theme === 'cyber' ? "text-gray-400" : "text-white")}>
                            Project Name
                        </label>
                        <input
                            required
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                            className={cn(
                                "w-full px-4 py-3 transition-colors focus:outline-none",
                                theme === 'cyber'
                                    ? "bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-cyan-500"
                                    : "bg-[#faf9f6] border-2 border-black text-black focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                            )}
                            placeholder="My Awesome App"
                        />
                    </div>
                    <div>
                        <label className={cn("block text-xs font-bold uppercase tracking-wider mb-2", theme === 'cyber' ? "text-gray-400" : "text-white")}>
                            Description
                        </label>
                        <textarea
                            value={formData.description}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                            className={cn(
                                "w-full px-4 py-3 min-h-[100px] transition-colors focus:outline-none resize-none",
                                theme === 'cyber'
                                    ? "bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-cyan-500"
                                    : "bg-[#faf9f6] border-2 border-black text-black focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                            )}
                            placeholder="What does it do?"
                        />
                    </div>
                    <div className="grid grid-cols-1 gap-4">
                        <div>
                            <label className={cn("block text-xs font-bold uppercase tracking-wider mb-2", theme === 'cyber' ? "text-gray-400" : "text-white")}>
                                Tech Stack (Select or Type & Enter)
                            </label>
                            <div className={cn(
                                "w-full p-2 rounded-lg border transition-colors flex flex-wrap gap-2",
                                theme === 'cyber'
                                    ? "bg-gray-800 border-gray-700 focus-within:border-cyan-500"
                                    : "bg-black border border-[#D8000C] text-white"
                            )}>
                                {formData.language && formData.language.split(',').filter(Boolean).map(tag => (
                                    <span key={tag} className={cn(
                                        "text-xs font-bold px-2 py-1 rounded flex items-center gap-1",
                                        theme === 'cyber' ? "bg-cyan-500/20 text-cyan-400" : "bg-[#D8000C] text-white transform -skew-x-12"
                                    )}>
                                        <span className={cn(theme !== 'cyber' && "transform skew-x-12 inline-flex items-center gap-1")}>
                                            {tag}
                                            <button type="button" onClick={() => handleRemoveTag(tag)}><X size={10} /></button>
                                        </span>
                                    </span>
                                ))}
                                <input
                                    value={tagInput}
                                    onChange={e => setTagInput(e.target.value)}
                                    onKeyDown={handleTagInputKeyDown}
                                    className="bg-transparent outline-none flex-grow min-w-[100px] text-sm py-1"
                                    placeholder="Add tech..."
                                />
                            </div>
                            {/* Suggestions */}
                            <div className="flex flex-wrap gap-2 mt-2">
                                {SUGGESTED_TAGS.map(tag => (
                                    <button
                                        key={tag}
                                        type="button"
                                        onClick={() => handleAddTag(tag)}
                                        className={cn(
                                            "text-[10px] font-bold px-2 py-1 rounded-full border transition-all hover:scale-105",
                                            theme === 'cyber'
                                                ? "border-gray-700 text-gray-400 hover:text-cyan-400 hover:border-cyan-500"
                                                : "border-[#D8000C] text-gray-400 hover:text-white hover:bg-[#D8000C] transform -skew-x-12"
                                        )}
                                    >
                                        <span className={cn(theme !== 'cyber' && "block transform skew-x-12")}>
                                            + {tag}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <label className={cn("block text-xs font-bold uppercase tracking-wider mb-2", theme === 'cyber' ? "text-gray-400" : "text-white")}>
                                Link (Optional)
                            </label>
                            <input
                                value={formData.html_url}
                                onChange={e => setFormData({ ...formData, html_url: e.target.value })}
                                className={cn(
                                    "w-full px-4 py-3 transition-colors focus:outline-none",
                                    theme === 'cyber'
                                        ? "bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-cyan-500"
                                        : "bg-black border border-[#D8000C] text-white placeholder-gray-500 focus:shadow-[0_0_10px_#D8000C]"
                                )}
                                placeholder="https://..."
                            />
                        </div>
                    </div>
                    <button
                        type="submit"
                        className={cn(
                            "w-full py-4 font-black transition-all text-lg mt-6",
                            theme === 'cyber'
                                ? "bg-cyan-500 text-gray-900 rounded-xl hover:bg-cyan-400 hover:shadow-[0_0_20px_rgba(34,211,238,0.4)]"
                                : "bg-[#D8000C] text-white border-2 border-white/50 shadow-[4px_4px_0px_white] hover:-translate-y-1 hover:shadow-[6px_6px_0px_white] transform -skew-x-6 uppercase tracking-widest"
                        )}
                    >
                        <span className={cn(theme !== 'cyber' && "block transform skew-x-6")}>
                            Save Project
                        </span>
                    </button>
                </form>
            </div>
        </div>,
        document.body
    );
};

const DeleteModal = ({ isOpen, onClose, onConfirm, theme, t }) => {
    if (!isOpen) return null;

    return createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-[fadeIn_0.2s_ease-out]">
            <div className={cn(
                "relative w-full max-w-sm p-6 text-center animate-[scaleIn_0.3s_ease-out]",
                theme === 'cyber'
                    ? "bg-gray-900 border border-red-500/50 rounded-2xl shadow-[0_0_50px_rgba(239,68,68,0.2)]"
                    : "bg-black border-2 border-red-600 shadow-[8px_8px_0px_#D8000C] transform -skew-x-3"
            )}>
                <div className={cn(
                    "w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center animate-bounce",
                    theme === 'cyber' ? "bg-red-500/10 text-red-500" : "bg-red-600 text-white border-2 border-white transform rotate-3"
                )}>
                    <Trash2 size={32} />
                </div>

                <h3 className={cn(
                    "text-xl font-black mb-2 uppercase",
                    theme === 'cyber' ? "text-white" : "text-white font-black tracking-tighter text-2xl skew-x-[-10deg]"
                )}>
                    {t('portfolio.deleteConfirm')}
                </h3>

                <div className="flex gap-3 justify-center mt-6">
                    <button
                        onClick={onClose}
                        className={cn(
                            "px-6 py-2 font-bold rounded-lg transition-all",
                            theme === 'cyber'
                                ? "text-gray-400 hover:text-white hover:bg-white/10"
                                : "bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white border border-gray-600 transform -skew-x-12"
                        )}
                    >
                        <span className={cn(theme !== 'cyber' && "block transform skew-x-12")}>Cancel</span>
                    </button>
                    <button
                        onClick={onConfirm}
                        className={cn(
                            "px-6 py-2 font-bold rounded-lg transition-all shadow-lg",
                            theme === 'cyber'
                                ? "bg-red-500 text-white hover:bg-red-600 hover:shadow-[0_0_20px_rgba(239,68,68,0.4)]"
                                : "bg-red-600 text-white border border-white hover:bg-red-700 shadow-[4px_4px_0px_white] transform -skew-x-12"
                        )}
                    >
                        <span className={cn(theme !== 'cyber' && "block transform skew-x-12")}>Delete</span>
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};

const Portfolio = () => {
    const { repos, loading, error } = useGitHubRepos('OattaO-1');
    const { theme } = useTheme();
    const { t } = useLanguage();
    const [manualProjects, setManualProjects] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState(null);

    useEffect(() => {
        const saved = localStorage.getItem('manual_projects');
        if (saved) setManualProjects(JSON.parse(saved));
    }, []);

    const handleAddProject = (project) => {
        const updated = [project, ...manualProjects];
        setManualProjects(updated);
        localStorage.setItem('manual_projects', JSON.stringify(updated));
    };

    const handleDeleteClick = (e, id) => {
        e.preventDefault();
        e.stopPropagation();
        setItemToDelete(id);
    };

    const confirmDelete = () => {
        if (itemToDelete) {
            const updated = manualProjects.filter(p => p.id !== itemToDelete);
            setManualProjects(updated);
            localStorage.setItem('manual_projects', JSON.stringify(updated));
            setItemToDelete(null);
        }
    };

    const allProjects = [...manualProjects, ...repos];

    if (loading) return (
        <div className="pt-24 px-4 flex justify-center items-center min-h-[50vh]">
            <div className="flex flex-col items-center gap-4">
                <RefreshCw className={cn(
                    "animate-spin",
                    theme === 'cyber' ? "text-cyan-400" : "text-black"
                )} size={48} />
                <p className={cn(
                    "font-mono animate-pulse",
                    theme === 'cyber' ? "text-cyan-400" : "text-black font-bold uppercase"
                )}>{t('portfolio.loading')}</p>
            </div>
        </div>
    );

    if (error) return (
        <div className="pt-24 px-4 text-center">
            <h2 className={cn("text-2xl font-bold mb-2", theme === 'cyber' ? "text-red-400" : "text-red-600 font-['Bangers']")}>{t('portfolio.error')}</h2>
            <p className={cn(theme === 'cyber' ? "text-gray-400" : "text-black")}>{error}</p>
        </div>
    );

    return (
        <div className="min-h-screen pt-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-20 relative transition-colors duration-500">
            {/* === THEME BACKGROUNDS === */}
            {theme === 'cyber' && (
                <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.05)_1px,transparent_1px)] bg-[size:40px_40px]" />
                    <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-cyan-900/20 to-transparent blur-3xl" />
                </div>
            )}

            {theme !== 'cyber' && (
                <div className="absolute inset-0 pointer-events-none z-0 bg-[#1a1a1a] overflow-hidden">
                    <div className="absolute inset-0 opacity-20 persona-bg-pattern animate-[pulse_8s_ease-in-out_infinite]" />

                    {/* Mascot Decoration - Peeking from bottom left */}
                    <div className="absolute bottom-[-20px] left-[-20px] w-32 md:w-48 z-20 animate-[bounce_3s_infinite]">
                        <img
                            src="/assets/persona_cat.png"
                            alt="Mascot"
                            className="w-full h-full object-contain drop-shadow-[5px_5px_0px_rgba(255,255,255,0.2)] transform -rotate-12"
                        />
                    </div>
                </div>
            )}

            <div className="relative z-10">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                    <div className="flex flex-col md:flex-row items-baseline gap-4">
                        <h1 className={cn(
                            "text-4xl md:text-5xl font-black tracking-widest",
                            theme === 'cyber' ? "text-white" : "text-white italic uppercase transform -skew-x-12 drop-shadow-[3px_3px_0px_#D8000C]"
                        )}>
                            {t('portfolio.title')}
                        </h1>
                        <span className={cn(
                            "text-sm font-bold px-3 py-1 rounded-full",
                            theme === 'cyber' ? "bg-gray-800 text-cyan-400 border border-cyan-500/30" : "bg-[#D8000C] text-white transform -skew-x-12"
                        )}>
                            <span className={cn(theme !== 'cyber' && "block transform skew-x-12")}>{allProjects.length} Projects</span>
                        </span>
                    </div>

                    <button
                        onClick={() => setIsModalOpen(true)}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2 font-bold transition-all duration-300 text-sm relative overflow-hidden group",
                            theme === 'cyber'
                                ? "rounded-xl bg-cyan-500 text-gray-900 border border-cyan-400 hover:bg-cyan-400 hover:shadow-[0_0_20px_rgba(34,211,238,0.4)] hover:scale-105 active:scale-95"
                                : "bg-[#D8000C] text-white border border-white hover:bg-white hover:text-[#D8000C] shadow-[4px_4px_0px_white] transform -skew-x-12 hover:-translate-y-1 active:translate-y-0 active:shadow-none"
                        )}
                    >
                        <div className={cn("flex items-center gap-2", theme !== 'cyber' && "transform skew-x-12")}>
                            <Plus size={16} />
                            Add Project
                        </div>
                    </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 animate-[fadeInUp_0.4s_ease-out]">
                    {allProjects.map((repo) => (
                        <a
                            key={repo.id}
                            href={repo.html_url || '#'}
                            target={repo.html_url ? "_blank" : "_self"}
                            onClick={e => !repo.html_url && e.preventDefault()}
                            rel="noopener noreferrer"
                            className={cn(
                                "group relative flex flex-col p-4 h-full transition-all duration-300 overflow-hidden",
                                theme === 'cyber'
                                    ? "bg-slate-900/60 backdrop-blur-md border border-gray-700/50 rounded-xl hover:border-cyan-500/50 hover:shadow-[0_0_20px_rgba(6,182,212,0.15)] hover:-translate-y-1"
                                    : "bg-black border border-[#D8000C] shadow-[5px_5px_0px_rgba(216,0,12,0.3)] hover:shadow-[8px_8px_0px_#D8000C] hover:-translate-y-1 hover:rotate-1 transform transition-all duration-300"
                            )}
                        >
                            {/* Decorative background embellishments */}
                            {theme === 'cyber' && (
                                <>
                                    <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                </>
                            )}
                            <div className="flex items-start justify-between mb-3">
                                <div className={cn(
                                    "p-2 rounded-lg transition-colors",
                                    theme === 'cyber' ? "bg-gray-800 text-cyan-400 group-hover:bg-cyan-500/10 group-hover:text-cyan-300" : "bg-[#D8000C] text-white transform -skew-x-12"
                                )}>
                                    <div className={cn(theme !== 'cyber' && "transform skew-x-12")}>
                                        {repo.isManual ? <Code size={20} /> : <Github size={20} />}
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    {repo.isManual && (
                                        <button
                                            onClick={(e) => handleDeleteClick(e, repo.id)}
                                            className={cn(
                                                "p-1.5 rounded transition-colors z-20 relative",
                                                theme === 'cyber'
                                                    ? "text-gray-500 hover:bg-red-500/20 hover:text-red-400"
                                                    : "text-gray-500 hover:text-red-500 hover:bg-white/10 rounded-full"
                                            )}
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    )}
                                    {repo.html_url && (
                                        <ExternalLink size={16} className={cn("transition-colors", theme === 'cyber' ? "text-gray-600 group-hover:text-white" : "text-black")} />
                                    )}
                                </div>
                            </div>

                            <h3 className={cn(
                                "text-lg font-bold mb-1 transition-colors leading-tight",
                                theme === 'cyber' ? "text-white group-hover:text-cyan-400" : "text-white font-black text-xl italic tracking-wide group-hover:text-[#D8000C]"
                            )}>
                                {repo.name}
                            </h3>

                            <p className={cn(
                                "text-xs mb-4 flex-grow line-clamp-3 leading-relaxed",
                                theme === 'cyber' ? "text-gray-400" : "text-gray-400 font-medium"
                            )}>
                                {repo.description || t('portfolio.noDesc')}
                            </p>

                            <div className="flex flex-wrap gap-1 mt-auto pt-3 border-t border-gray-800/50">
                                {(repo.language || 'Project').split(',').map((tech, i) => (
                                    <span key={i} className={cn(
                                        "text-[10px] font-bold px-1.5 py-0.5 uppercase tracking-wider",
                                        theme === 'cyber' ? "text-cyan-500 bg-cyan-500/10 rounded" : "text-black bg-white transform -skew-x-12 border border-[#D8000C]"
                                    )}>
                                        <span className={cn(theme !== 'cyber' && "block transform skew-x-12")}>
                                            {tech.trim()}
                                        </span>
                                    </span>
                                ))}

                                {repo.html_url && !repo.isManual && (
                                    <span className={cn(
                                        "text-[10px] font-bold flex items-center gap-1 ml-auto",
                                        theme === 'cyber' ? "text-gray-500 group-hover:text-cyan-400 transition-colors" : "text-white group-hover:text-[#D8000C]"
                                    )}>
                                        GITHUB <ArrowUpRight size={10} />
                                    </span>
                                )}
                            </div>
                        </a>
                    ))}
                </div>
                {
                    allProjects.length === 0 && !loading && (
                        <div className={cn(
                            "text-center mt-12 font-mono",
                            theme === 'cyber' ? "text-gray-500" : "text-black font-bold"
                        )}>
                            [SYSTEM]: No projects found. Start building!
                        </div>
                    )
                }

                <ProjectModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleAddProject}
                    theme={theme}
                    t={t}
                />

                <DeleteModal
                    isOpen={!!itemToDelete}
                    onClose={() => setItemToDelete(null)}
                    onConfirm={confirmDelete}
                    theme={theme}
                    t={t}
                />
            </div>
        </div>
    );
};

export default Portfolio;
