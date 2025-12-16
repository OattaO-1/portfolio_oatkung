
import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Gamepad2, Film, BookOpen, Star, TrendingUp, Plus, X, Pencil, Trash2, Image as ImageIcon, Upload, AlertTriangle, Clock } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { cn } from '../utils/cn';

const INITIAL_DATA = [
    { id: 1, title: 'Elden Ring', rating: 9.8, category: 'Game', tier: 'SSR', playtime: 150, image: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co4jni.jpg' },
    { id: 2, title: 'Baldur\'s Gate 3', rating: 9.9, category: 'Game', tier: 'SSR', playtime: 200, image: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co670h.jpg' },
    { id: 3, title: 'Oppenheimer', rating: 9.5, category: 'Movie', tier: 'S', playtime: 3, image: 'https://m.media-amazon.com/images/M/MV5BMDBmYTZjOWUtN2E0ZS00MTUyLTk2NzgtOTgxMTU1MDgyOGQzXkEyXkFqcGdeQXVyNzI3NjY3NjQ@._V1_FMjpg_UX1000_.jpg' },
    { id: 4, title: 'Attack on Titan', rating: 9.7, category: 'Manga', tier: 'SSR', playtime: 0, image: 'https://upload.wikimedia.org/wikipedia/en/d/d6/Shingeki_no_Kyojin_manga_volume_1.jpg' },
    { id: 5, title: 'Cyberpunk 2077', rating: 8.5, category: 'Game', tier: 'B', playtime: 80, image: 'https://upload.wikimedia.org/wikipedia/en/9/9f/Cyberpunk_2077_box_art.jpg' },
    { id: 6, title: 'Interstellar', rating: 8.6, category: 'Movie', tier: 'A', image: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg' },
    { id: 7, title: 'Dune: Part Two', rating: 8.9, category: 'Movie', tier: 'S', image: 'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg' },
    { id: 8, title: 'The Dark Knight', rating: 9.0, category: 'Movie', tier: 'S', image: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg' },
    { id: 9, title: 'One Piece', rating: 9.2, category: 'Manga', tier: 'SSR', image: 'https://cdn.myanimelist.net/images/manga/2/253146.jpg' },
    { id: 10, title: 'Berserk', rating: 9.4, category: 'Manga', tier: 'SSR', image: 'https://cdn.myanimelist.net/images/manga/1/157897.jpg' },
    { id: 11, title: 'Vagabond', rating: 9.1, category: 'Manga', tier: 'S', image: 'https://cdn.myanimelist.net/images/manga/1/259070.jpg' },
    { id: 12, title: 'Vinland Saga', rating: 9.0, category: 'Manga', tier: 'A', image: 'https://cdn.myanimelist.net/images/manga/2/188925.jpg' },
];

const TIERS = [
    { label: 'SSR', color: 'bg-red-500', text: 'text-red-500' },
    { label: 'S', color: 'bg-orange-500', text: 'text-orange-500' },
    { label: 'A', color: 'bg-yellow-500', text: 'text-yellow-500' },
    { label: 'B', color: 'bg-green-500', text: 'text-green-500' },
    { label: 'C', color: 'bg-blue-500', text: 'text-blue-500' },
    { label: 'D', color: 'bg-gray-500', text: 'text-gray-500' },
];

const ItemCard = ({ item, theme, onEdit, onDelete, onDragStart, compact }) => (
    <div
        draggable="true"
        onDragStart={(e) => onDragStart(e, item)}
        className={cn(
            "group relative overflow-hidden transition-all duration-300 h-full cursor-move",
            theme === 'cyber'
                ? "bg-gray-900 rounded-xl border border-gray-800 hover:border-cyan-500/50 hover:-translate-y-1"
                : "bg-black border-2 border-[#D8000C] hover:-translate-y-1 shadow-[4px_4px_0px_#D8000C] hover:shadow-[6px_6px_0px_#D8000C] transform -skew-x-2 mx-2"
        )}>
        {/* Actions */}
        <div className={cn(
            "absolute top-2 right-2 z-20 flex gap-2 transition-opacity",
            theme === 'cyber' ? "opacity-0 group-hover:opacity-100" : "opacity-0 group-hover:opacity-100"
        )}>
            <button
                onClick={() => onEdit(item)}
                className={cn(
                    "p-1.5 transition-colors shadow-lg",
                    theme === 'cyber'
                        ? "rounded-lg bg-gray-800/90 backdrop-blur text-cyan-400 hover:bg-cyan-500 hover:text-gray-900"
                        : "bg-black border border-[#D8000C] text-white hover:bg-[#D8000C] hover:text-white transform skew-x-2"
                )}
            >
                <Pencil size={compact ? 10 : 12} className={cn(theme === 'manga' && "stroke-[2.5px]")} />
            </button>
            <button
                onClick={() => onDelete(item.id)}
                className={cn(
                    "p-1.5 transition-colors shadow-lg",
                    theme === 'cyber'
                        ? "rounded-lg bg-gray-800/90 backdrop-blur text-red-400 hover:bg-red-500 hover:text-white"
                        : "bg-black border border-red-500 text-red-500 hover:bg-red-600 hover:text-white transform skew-x-2"
                )}
            >
                <Trash2 size={compact ? 10 : 12} className={cn(theme === 'manga' && "stroke-[2.5px]")} />
            </button>
        </div>

        {/* Image Area */}
        <div className={cn(
            "aspect-[3/4] relative flex items-center justify-center overflow-hidden",
            theme === 'cyber' ? "bg-gray-800" : "bg-[#111] border-b-2 border-[#D8000C]"
        )}>
            {item.image ? (
                <div className="w-full h-full relative">
                    <img
                        src={item.image}
                        alt={item.title}
                        className={cn(
                            "w-full h-full object-cover transition-transform duration-500 group-hover:scale-110",
                            theme === 'persona' && "grayscale-[0.5] contrast-125 hover:grayscale-0"
                        )}
                    />
                    {theme === 'cyber' && (
                        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent opacity-60" />
                    )}
                </div>
            ) : (
                <span className={cn(
                    "font-bold transition-colors",
                    compact ? "text-2xl" : "text-4xl",
                    theme === 'cyber' ? "text-gray-700 group-hover:text-cyan-500/50" : "text-[#D8000C] font-black"
                )}>{item.title[0]}</span>
            )}

            {/* Status Batch */}
            <div className={cn(
                "absolute top-2 left-2 px-1.5 py-0.5 font-bold uppercase tracking-wider z-10",
                compact ? "text-[6px]" : "text-[8px]",
                theme === 'cyber'
                    ? "rounded bg-black/80 backdrop-blur text-cyan-400 border border-cyan-500/20"
                    : "bg-[#D8000C] text-white border border-white shadow-md transform -skew-x-12"
            )}>
                <span className={cn(theme !== 'cyber' && "block transform skew-x-12")}>{item.tier || 'N/A'}</span>
            </div>
        </div>

        {/* Content */}
        <div className={cn("relative", compact ? "p-2" : "p-3", theme !== 'cyber' && "transform skew-x-2")}>
            <h3 className={cn(
                "font-bold mb-1 transition-colors truncate",
                compact ? "text-xs" : "text-base",
                theme === 'cyber' ? "text-gray-100 group-hover:text-cyan-400" : "text-white font-black italic tracking-wide text-lg"
            )}>{item.title}</h3>
            <div className={cn("flex items-center justify-between font-medium", compact ? "text-[8px]" : "text-[10px]")}>
                <span className={cn(
                    "uppercase tracking-wider",
                    theme === 'cyber' ? "text-gray-500" : "text-gray-400 font-bold"
                )}>{item.category}</span>
                <div className="flex gap-2">
                    {item.category === 'Game' && item.playtime > 0 && (
                        <div className={cn(
                            "flex items-center gap-1",
                            theme === 'cyber' ? "text-cyan-400" : "text-gray-400"
                        )}>
                            <Clock size={compact ? 8 : 10} />
                            <span>{item.playtime}h</span>
                        </div>
                    )}
                    <div className={cn(
                        "flex items-center gap-1",
                        theme === 'cyber' ? "text-yellow-500" : "text-[#D8000C]"
                    )}>
                        <Star size={compact ? 8 : 10} fill="currentColor" className={cn(theme === 'persona' && "stroke-[#D8000C] stroke-[1.5px]")} />
                        <span className={cn(theme === 'cyber' ? "text-gray-300" : "text-white font-bold")}>{item.rating}</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
);

// Replaced by inline rendering with ItemCard
const TierSection = ({ tier, items, theme, onEdit, onDelete, onDrop, onDragOver, onDragStart }) => {
    // Persona 5 Tier Colors
    const getPersonaTierStyle = (label) => {
        switch (label) {
            case 'SSR': return 'bg-[#D8000C] text-white border-2 border-white shadow-[4px_4px_0px_black]';
            case 'S': return 'bg-white text-[#D8000C] border-2 border-[#D8000C] shadow-[4px_4px_0px_black]';
            case 'A': return 'bg-[#222] text-white border-2 border-gray-600';
            case 'B': return 'bg-[#444] text-gray-300 border-2 border-gray-700';
            default: return 'bg-[#111] text-gray-600 border border-gray-800';
        }
    };

    return (
        <div className="flex mb-6 group">
            {/* Tier Header */}
            <div className={cn(
                "w-24 md:w-36 flex items-center justify-center font-black text-3xl md:text-5xl shrink-0 transition-transform duration-300 z-10",
                theme === 'cyber'
                    ? `text-black skew-x-[-10deg] ${tier.color}`
                    : `transform skew-x-[-15deg] ${getPersonaTierStyle(tier.label)}`
            )}>
                <span className={cn(theme !== 'cyber' && "transform skew-x-[15deg] drop-shadow-md")}>{tier.label}</span>
            </div>

            {/* Tier Content */}
            <div
                onDrop={(e) => onDrop(e, tier.label)}
                onDragOver={onDragOver}
                className={cn(
                    "flex-1 p-4 min-h-[140px] flex flex-wrap gap-4 transition-all relative ml-[-20px] pl-10",
                    theme === 'cyber'
                        ? "bg-gray-900/50 border border-gray-800 hover:bg-gray-800/50"
                        : "bg-[#0a0a0a] hover:bg-[#111]"
                )}
                style={theme === 'persona' ? {
                    clipPath: 'polygon(0 0, 100% 2%, 98% 100%, 0% 98%)',
                    backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, #1a1a1a 10px, #1a1a1a 20px)'
                } : {}}
            >
                {/* Persona decorative jagged underline */}
                {theme === 'persona' && (
                    <div className="absolute bottom-0 left-0 w-full h-1 bg-[#D8000C] transform skew-x-[-45deg] origin-bottom-left" />
                )}

                {items.map(item => (
                    <div key={item.id} className="w-32 md:w-40 z-10">
                        <ItemCard
                            item={item}
                            theme={theme}
                            onEdit={onEdit}
                            onDelete={onDelete}
                            onDragStart={onDragStart}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
};

const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message }) => {
    const { theme } = useTheme();
    const { t } = useLanguage();
    if (!isOpen) return null;

    return createPortal(
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className={cn(
                "w-full max-w-sm p-6 transform scale-100 animate-in zoom-in-95 duration-200",
                theme === 'cyber'
                    ? "bg-gray-900 rounded-2xl border border-gray-800 shadow-2xl"
                    : "bg-[#1a1a1a] border-2 border-[#D8000C] shadow-[8px_8px_0px_#D8000C] transform -skew-x-2"
            )}>
                <div className="flex flex-col items-center text-center mb-6">
                    <div className={cn(
                        "p-3 rounded-full mb-4",
                        theme === 'cyber' ? "bg-red-500/10 text-red-500" : "bg-red-600/20 text-red-500 border border-red-500"
                    )}>
                        <AlertTriangle size={32} />
                    </div>
                    <h3 className={cn(
                        "text-xl font-bold mb-2",
                        theme === 'cyber' ? "text-white" : "text-white font-black uppercase text-2xl tracking-wide transform skew-x-[-10deg]"
                    )}>{title}</h3>
                    <p className={cn(
                        "text-sm leading-relaxed",
                        theme === 'cyber' ? "text-gray-400" : "text-gray-400 font-medium"
                    )}>{message}</p>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={onClose}
                        className={cn(
                            "flex-1 px-4 py-2.5 font-bold transition-colors",
                            theme === 'cyber'
                                ? "rounded-xl text-gray-400 hover:bg-gray-800"
                                : "bg-gray-800 text-gray-400 border border-gray-600 hover:bg-gray-700 hover:text-white transform -skew-x-12"
                        )}
                    >
                        <span className={cn(theme !== 'cyber' && "block transform skew-x-12")}>{t('favorites.cancel')}</span>
                    </button>
                    <button
                        onClick={onConfirm}
                        className={cn(
                            "flex-1 px-4 py-2.5 font-bold transition-colors",
                            theme === 'cyber'
                                ? "rounded-xl bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-500/20"
                                : "bg-red-600 border border-white text-white hover:bg-red-700 shadow-[2px_2px_0px_white] transform -skew-x-12"
                        )}
                    >
                        <span className={cn(theme !== 'cyber' && "block transform skew-x-12")}>{t('favorites.delete')}</span>
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};

const FavoriteModal = ({ isOpen, onClose, onSave, initialData }) => {
    const { theme } = useTheme();
    const { t } = useLanguage();
    if (!isOpen) return null;

    const [formData, setFormData] = useState(initialData || {
        title: '',
        rating: '',
        category: 'Game',
        tier: 'A',
        image: '',
        playtime: 0
    });
    const fileInputRef = useRef(null);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({ ...formData, rating: parseFloat(formData.rating) });
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) { // 5MB limit
                alert("File too big! (Max 5MB)");
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData({ ...formData, image: reader.result });
            };
            reader.readAsDataURL(file);
        }
    };

    const triggerFileInput = () => {
        fileInputRef.current.click();
    };

    return createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className={cn(
                "w-full max-w-md shadow-2xl overflow-hidden",
                theme === 'cyber'
                    ? "bg-gray-900 rounded-2xl border border-gray-800"
                    : "bg-[#1a1a1a] border-2 border-[#D8000C] shadow-[10px_10px_0px_#D8000C] transform -skew-x-2"
            )}>
                <div className={cn(
                    "flex items-center justify-between p-6 border-b",
                    theme === 'cyber' ? "border-gray-800" : "border-[#D8000C] bg-red-900/10 text-white"
                )}>
                    <h3 className={cn(
                        "text-xl font-bold",
                        theme === 'cyber' ? "text-white" : "font-black tracking-widest uppercase transform skew-x-[-10deg]"
                    )}>
                        {initialData ? t('favorites.edit') : t('favorites.add')}
                    </h3>
                    <button onClick={onClose} className={cn(
                        "transition-colors",
                        theme === 'cyber' ? "text-gray-400 hover:text-white" : "text-white hover:text-gray-300"
                    )}>
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className={cn(
                            "block text-xs font-bold uppercase tracking-wider mb-2",
                            theme === 'cyber' ? "text-gray-400" : "text-white"
                        )}>{t('favorites.labels.title')}</label>
                        <input
                            type="text"
                            required
                            value={formData.title}
                            onChange={e => setFormData({ ...formData, title: e.target.value })}
                            className={cn(
                                "w-full px-4 py-3 transition-colors focus:outline-none",
                                theme === 'cyber'
                                    ? "bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-cyan-500"
                                    : "bg-black border border-[#D8000C] text-white focus:shadow-[0_0_10px_#D8000C]"
                            )}
                            placeholder="Enter title..."
                        />
                    </div>

                    <div>
                        <label className={cn(
                            "block text-xs font-bold uppercase tracking-wider mb-2",
                            theme === 'cyber' ? "text-gray-400" : "text-white"
                        )}>{t('favorites.labels.cover')}</label>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleImageUpload}
                            accept="image/*"
                            className="hidden"
                        />

                        <div className="flex gap-4 items-start">
                            <div
                                onClick={triggerFileInput}
                                className={cn(
                                    "relative w-24 h-32 flex flex-col items-center justify-center cursor-pointer transition-all group overflow-hidden",
                                    theme === 'cyber'
                                        ? "rounded-lg border-2 border-dashed border-gray-700 hover:border-cyan-500 hover:bg-gray-800/50"
                                        : "border border-dashed border-[#D8000C] hover:bg-[#D8000C]/10 bg-black",
                                    formData.image && (theme === 'cyber' ? "border-none" : "border-solid")
                                )}
                            >
                                {formData.image ? (
                                    <>
                                        <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                            <Pencil size={20} className="text-white" />
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <Upload className={cn("mb-1", theme === 'cyber' ? "text-gray-500 group-hover:text-cyan-400" : "text-[#D8000C]")} size={24} />
                                        <span className={cn("text-[10px] uppercase font-bold", theme === 'cyber' ? "text-gray-500" : "text-gray-400")}>{t('favorites.upload')}</span>
                                    </>
                                )}
                            </div>

                            <div className="flex-1">
                                <p className={cn("text-sm mb-2", theme === 'cyber' ? "text-gray-400" : "text-gray-400 font-medium")}>
                                    {t('favorites.uploadText')}
                                </p>
                                {formData.image && (
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, image: '' })}
                                        className="text-xs text-red-400 hover:text-red-300 font-bold flex items-center gap-1"
                                    >
                                        <Trash2 size={12} /> {t('favorites.removeImage')}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className={cn(
                                "block text-xs font-bold uppercase tracking-wider mb-2",
                                theme === 'cyber' ? "text-gray-400" : "text-white"
                            )}>{t('favorites.labels.rating')}</label>
                            <input
                                type="number"
                                required
                                min="0"
                                max="10"
                                step="0.1"
                                value={formData.rating}
                                onChange={e => setFormData({ ...formData, rating: e.target.value })}
                                className={cn(
                                    "w-full px-4 py-3 transition-colors focus:outline-none",
                                    theme === 'cyber'
                                        ? "bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-cyan-500"
                                        : "bg-[#faf9f6] border-2 border-black text-black focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                                )}
                                placeholder="0.0 - 10.0"
                            />
                        </div>
                        {formData.category === 'Game' && (
                            <div>
                                <label className={cn(
                                    "block text-xs font-bold uppercase tracking-wider mb-2",
                                    theme === 'cyber' ? "text-gray-400" : "text-white"
                                )}>Playtime (Hrs)</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={formData.playtime || ''}
                                    onChange={e => setFormData({ ...formData, playtime: parseInt(e.target.value) || 0 })}
                                    className={cn(
                                        "w-full px-4 py-3 transition-colors focus:outline-none",
                                        theme === 'cyber'
                                            ? "bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-cyan-500"
                                            : "bg-black border border-[#D8000C] text-white focus:shadow-[0_0_10px_#D8000C]"
                                    )}
                                    placeholder="e.g. 120"
                                />
                            </div>
                        )}
                        <div>
                            <label className={cn(
                                "block text-xs font-bold uppercase tracking-wider mb-2",
                                theme === 'cyber' ? "text-gray-400" : "text-white"
                            )}>{t('favorites.labels.category')}</label>
                            <select
                                value={formData.category}
                                onChange={e => setFormData({ ...formData, category: e.target.value })}
                                className={cn(
                                    "w-full px-4 py-3 transition-colors focus:outline-none",
                                    theme === 'cyber'
                                        ? "bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-cyan-500"
                                        : "bg-[#faf9f6] border-2 border-black text-black focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                                )}
                            >
                                <option value="Game">Game</option>
                                <option value="Movie">Movie</option>
                                <option value="Manga">Manga</option>
                            </select>
                        </div>
                        <div>
                            <label className={cn(
                                "block text-xs font-bold uppercase tracking-wider mb-2",
                                theme === 'cyber' ? "text-gray-400" : "text-white"
                            )}>Tier</label>
                            <select
                                value={formData.tier}
                                onChange={e => setFormData({ ...formData, tier: e.target.value })}
                                className={cn(
                                    "w-full px-4 py-3 transition-colors focus:outline-none",
                                    theme === 'cyber'
                                        ? "bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-cyan-500"
                                        : "bg-[#faf9f6] border-2 border-black text-black focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                                )}
                            >
                                {TIERS.map(tier => (
                                    <option key={tier.label} value={tier.label}>{tier.label}</option>
                                ))}
                            </select>
                        </div>
                    </div>


                    <div className="pt-4 flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className={cn(
                                "flex-1 px-4 py-3 font-bold transition-colors",
                                theme === 'cyber'
                                    ? "text-gray-400 hover:bg-gray-800 rounded-xl"
                                    : "bg-gray-800 border border-gray-600 text-gray-400 hover:text-white hover:bg-gray-700 transform -skew-x-12"
                            )}
                        >
                            <span className={cn(theme !== 'cyber' && "block transform skew-x-12")}>{t('favorites.cancel')}</span>
                        </button>
                        <button
                            type="submit"
                            className={cn(
                                "flex-1 px-4 py-3 font-bold transition-colors",
                                theme === 'cyber'
                                    ? "bg-cyan-500 text-gray-900 hover:bg-cyan-400 rounded-xl"
                                    : "bg-[#D8000C] text-white border border-white hover:bg-white hover:text-[#D8000C] shadow-[4px_4px_0px_white] transform -skew-x-12"
                            )}
                        >
                            <span className={cn(theme !== 'cyber' && "block transform skew-x-12")}>{t('favorites.save')}</span>
                        </button>
                    </div>
                </form>
            </div >
        </div >,
        document.body
    );
};

const Favorites = () => {
    const { theme } = useTheme();
    const { t } = useLanguage();
    const [items, setItems] = useState(() => {
        const saved = localStorage.getItem('favorites');
        if (saved) {
            const parsed = JSON.parse(saved);
            // Migration: Add tier to existing items if missing
            return parsed.map(item => {
                let newItem = { ...item };
                if (!newItem.tier) {
                    let tier = 'B';
                    if (newItem.rating >= 9.5) tier = 'SSR';
                    else if (newItem.rating >= 9.0) tier = 'S';
                    else if (newItem.rating >= 8.0) tier = 'A';
                    else if (newItem.rating >= 7.0) tier = 'B';
                    else if (newItem.rating >= 6.0) tier = 'C';
                    else tier = 'D';
                    newItem.tier = tier;
                }
                if (!newItem.playtime) {
                    newItem.playtime = 0;
                }
                return newItem;
            });
        }
        return INITIAL_DATA;
    });

    useEffect(() => {
        localStorage.setItem('favorites', JSON.stringify(items));
    }, [items]);

    const [activeTab, setActiveTab] = useState('All');
    const [viewMode, setViewMode] = useState('List'); // 'List' or 'Tier'
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteConfirmation, setDeleteConfirmation] = useState({ isOpen: false, id: null });

    // Drag and Drop Handlers
    const handleDragStart = (e, item) => {
        e.dataTransfer.setData("itemId", item.id);
        e.dataTransfer.effectAllowed = "move";
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
    };

    const handleDrop = (e, targetTier) => {
        e.preventDefault();
        const itemId = e.dataTransfer.getData("itemId");
        // Convert to number if IDs are numbers, or string if strings. My IDs are mixed (initial are numbers, new are timestamps).
        // Let's coerce to string for comparison or check both.
        const item = items.find(i => i.id.toString() === itemId.toString());

        if (item && item.tier !== targetTier) {
            setItems(items.map(i =>
                i.id === item.id ? { ...i, tier: targetTier } : i
            ));
        }
    };

    const handleAddItem = (newItem) => {
        const item = { ...newItem, id: Date.now() };
        setItems([item, ...items]);
        setIsModalOpen(false);
    };

    const handleUpdateItem = (updatedItem) => {
        setItems(items.map(item => item.id === updatedItem.id ? updatedItem : item));
        setIsModalOpen(false);
        setEditingItem(null);
    };

    // Trigger delete confirmation
    const handleDeleteClick = (id) => {
        setDeleteConfirmation({ isOpen: true, id });
    };

    // Actual delete action
    const confirmDelete = () => {
        if (deleteConfirmation.id) {
            setItems(items.filter(item => item.id !== deleteConfirmation.id));
            setDeleteConfirmation({ isOpen: false, id: null });
        }
    };

    const openEditModal = (item) => {
        setEditingItem(item);
        setIsModalOpen(true);
    };

    const openAddModal = () => {
        setEditingItem(null);
        setIsModalOpen(true);
    };

    return (
        <div className="min-h-screen pt-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-20 relative">
            {theme === 'persona' && (
                <div className="absolute inset-0 pointer-events-none z-0 bg-[#1a1a1a] overflow-hidden">
                    <div className="absolute inset-0 opacity-20 persona-bg-pattern animate-[pulse_8s_ease-in-out_infinite]" />

                    {/* Action Silhouette - Background Element */}
                    <div className="absolute top-20 right-[-100px] w-[500px] opacity-10 rotate-12 mix-blend-screen pointer-events-none">
                        <img
                            src="/assets/persona_action.png"
                            alt="Action Silhouette"
                            className="w-full h-full object-contain"
                        />
                    </div>
                </div>
            )}
            <div className="relative z-10">

                {/* Hero Section */}
                <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <div className={cn(
                            "inline-flex items-center gap-2 px-3 py-1 text-[10px] font-bold tracking-widest uppercase mb-2",
                            theme === 'cyber'
                                ? "rounded-full bg-cyan-500/10 text-cyan-400"
                                : "bg-[#D8000C] text-white transform -skew-x-12"
                        )}>
                            <TrendingUp size={12} />
                            <span className={cn(theme !== 'cyber' && "transform skew-x-12 inline-block")}>{t('favorites.collection')}</span>
                        </div>

                        <h1 className={cn(
                            "text-4xl md:text-5xl font-bold mb-3 tracking-widest",
                            theme === 'cyber' ? "text-white" : "text-white font-black uppercase text-6xl transform skew-x-[-10deg] drop-shadow-[4px_4px_0px_#D8000C]"
                        )}>
                            {t('favorites.title')}
                        </h1>
                        <p className={cn(
                            "text-lg max-w-2xl leading-relaxed",
                            theme === 'cyber' ? "text-gray-400" : "text-gray-400 font-bold"
                        )}>
                            {t('favorites.description')}
                        </p>
                    </div>

                    <button
                        onClick={openAddModal}
                        className={cn(
                            "flex items-center gap-2 px-5 py-2.5 font-bold transition-all duration-300 text-sm relative overflow-hidden group",
                            theme === 'cyber'
                                ? "rounded-xl bg-cyan-500 text-gray-900 border border-cyan-400 hover:bg-cyan-400 hover:shadow-[0_0_25px_rgba(34,211,238,0.6)] hover:scale-105 active:scale-95 active:shadow-[0_0_10px_rgba(34,211,238,0.8)]"
                                : "bg-[#D8000C] text-white border border-white hover:bg-white hover:text-[#D8000C] shadow-[4px_4px_0px_white] transform -skew-x-12 hover:-translate-y-1 active:translate-y-0 active:shadow-none active:scale-95"
                        )}
                    >
                        <div className={cn(
                            "absolute inset-0 translate-y-[100%] group-hover:translate-y-0 transition-transform duration-300",
                            theme === 'cyber' ? "bg-white/20" : "bg-black/10"
                        )} />
                        <div className={cn("relative z-10 flex items-center gap-2", theme !== 'cyber' && "transform skew-x-12")}>
                            <Plus size={18} />
                            <span>{t('favorites.addNew')}</span>
                        </div>
                    </button>
                </div>

                {/* Filters & View Toggle */}
                <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                    {/* Tabs */}
                    <div className="flex gap-2">
                        {['All', 'Game', 'Movie', 'Manga'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={cn(
                                    "px-4 py-2 font-bold text-sm transition-all duration-200 active:scale-95 relative overflow-hidden group",
                                    activeTab === tab
                                        ? (theme === 'cyber'
                                            ? "bg-cyan-500 text-black rounded-lg shadow-[0_0_15px_rgba(34,211,238,0.5)] border border-cyan-400"
                                            : "bg-[#D8000C] text-white shadow-[4px_4px_0px_white] transform -skew-x-12 border border-white")
                                        : (theme === 'cyber'
                                            ? "text-gray-400 hover:text-cyan-400 hover:bg-gray-800/50 rounded-lg border border-transparent hover:border-cyan-500/30"
                                            : "bg-black text-gray-400 border border-gray-600 hover:border-[#D8000C] hover:text-[#D8000C] transform -skew-x-12")
                                )}
                            >
                                <span className={cn(theme !== 'cyber' && "block transform skew-x-12")}>{tab}</span>
                            </button>
                        ))}
                    </div>

                    {/* View Switch */}
                    <div className={cn(
                        "flex p-1 rounded-lg",
                        theme === 'cyber' ? "bg-gray-800" : "bg-black border border-[#D8000C]"
                    )}>
                        <button
                            onClick={() => setViewMode('List')}
                            className={cn(
                                "px-3 py-1.5 rounded-md font-bold text-xs flex items-center gap-2 transition-all duration-200 active:scale-95",
                                viewMode === 'List'
                                    ? (theme === 'cyber'
                                        ? "bg-cyan-500 text-black shadow-[0_0_15px_rgba(34,211,238,0.4)]"
                                        : "bg-[#D8000C] text-white shadow-[2px_2px_0px_white] transform -skew-x-12")
                                    : (theme === 'cyber'
                                        ? "text-gray-400 hover:text-cyan-400"
                                        : "text-gray-500 hover:text-white")
                            )}
                        >
                            <span className={cn(theme !== 'cyber' && "block transform skew-x-12")}>Grid</span>
                        </button>
                        <button
                            onClick={() => setViewMode('Tier')}
                            className={cn(
                                "px-3 py-1.5 rounded-md font-bold text-xs flex items-center gap-2 transition-all duration-200 active:scale-95",
                                viewMode === 'Tier'
                                    ? (theme === 'cyber'
                                        ? "bg-cyan-500 text-black shadow-[0_0_15px_rgba(34,211,238,0.4)]"
                                        : "bg-[#D8000C] text-white shadow-[2px_2px_0px_white] transform -skew-x-12")
                                    : (theme === 'cyber'
                                        ? "text-gray-400 hover:text-cyan-400"
                                        : "text-gray-500 hover:text-white")
                            )}
                        >
                            <span className={cn(theme !== 'cyber' && "block transform skew-x-12")}>Tier List</span>
                        </button>
                    </div>
                </div>

                {/* Content Area */}
                {viewMode === 'List' ? (
                    // GRID VIEW
                    <>
                        {(activeTab === 'All' || activeTab === 'Game') && (
                            <div className="mb-10">
                                <h2 className={cn("text-2xl font-bold mb-6", theme === 'cyber' ? "text-white" : "text-white font-black italic tracking-widest text-3xl transform skew-x-[-10deg] border-b-4 border-[#D8000C] inline-block pr-8")}>Games</h2>
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                                    {items.filter(i => i.category === 'Game').map(item => (
                                        <ItemCard key={item.id} item={item} theme={theme} onEdit={openEditModal} onDelete={handleDeleteClick} />
                                    ))}
                                </div>
                            </div>
                        )}
                        {(activeTab === 'All' || activeTab === 'Movie') && (
                            <div className="mb-10">
                                <h2 className={cn("text-2xl font-bold mb-6", theme === 'cyber' ? "text-white" : "text-white font-black italic tracking-widest text-3xl transform skew-x-[-10deg] border-b-4 border-[#D8000C] inline-block pr-8")}>Movies</h2>
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                                    {items.filter(i => i.category === 'Movie').map(item => (
                                        <ItemCard key={item.id} item={item} theme={theme} onEdit={openEditModal} onDelete={handleDeleteClick} />
                                    ))}
                                </div>
                            </div>
                        )}
                        {(activeTab === 'All' || activeTab === 'Manga') && (
                            <div className="mb-10">
                                <h2 className={cn("text-2xl font-bold mb-6", theme === 'cyber' ? "text-white" : "text-white font-black italic tracking-widest text-3xl transform skew-x-[-10deg] border-b-4 border-[#D8000C] inline-block pr-8")}>Manga</h2>
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                                    {items.filter(i => i.category === 'Manga').map(item => (
                                        <ItemCard key={item.id} item={item} theme={theme} onEdit={openEditModal} onDelete={handleDeleteClick} />
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                ) : (
                    // TIER LIST VIEW
                    <div className="space-y-2">
                        {TIERS.map(tier => {
                            const tierItems = items.filter(i => (activeTab === 'All' || i.category === activeTab) && (i.tier === tier.label));
                            return (
                                <TierSection
                                    key={tier.label}
                                    tier={tier}
                                    items={tierItems}
                                    theme={theme}
                                    onEdit={openEditModal}
                                    onDelete={handleDeleteClick}
                                    onDragStart={handleDragStart}
                                    onDrop={handleDrop}
                                    onDragOver={handleDragOver}
                                />
                            );
                        })}
                    </div>
                )}

                <FavoriteModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSave={editingItem ? handleUpdateItem : handleAddItem}
                    initialData={editingItem}
                    key={editingItem ? editingItem.id : 'new'}
                />

                <ConfirmModal
                    isOpen={deleteConfirmation.isOpen}
                    onClose={() => setDeleteConfirmation({ isOpen: false, id: null })}
                    onConfirm={confirmDelete}
                    title={t('favorites.deleteTitle')}
                    message={t('favorites.deleteMessage')}
                />
            </div>
        </div>
    );
};

export default Favorites;
