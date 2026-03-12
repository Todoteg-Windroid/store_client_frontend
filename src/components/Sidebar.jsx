import { useState, useEffect } from 'react';
import productService from '../services/productService';

export default function Sidebar({ onFilterChange, selectedTags = [] }) {
    const [tags, setTags] = useState([]);
    const [selected, setSelected] = useState(selectedTags);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        productService.getAllTags()
            .then(data => setTags(data || []))
            .catch(() => setTags([]))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => setSelected(selectedTags), [selectedTags]);

    const toggle = (tagId) => {
        const next = selected.includes(tagId)
            ? selected.filter(id => id !== tagId)
            : [...selected, tagId];
        setSelected(next);
        onFilterChange?.({ tags: next });
    };

    const clear = () => {
        setSelected([]);
        onFilterChange?.({ tags: [] });
    };

    return (
        <div className="col-span-1 hidden md:flex flex-col gap-4">
            {/* Header */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow px-5 py-4">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200 uppercase tracking-widest">
                        Categorías
                    </h3>
                    {selected.length > 0 && (
                        <button
                            onClick={clear}
                            className="text-xs text-primary hover:text-primary-600 font-medium transition flex items-center gap-1"
                        >
                            <i className="fa-solid fa-xmark text-[10px]"></i>
                            Limpiar
                        </button>
                    )}
                </div>

                {loading ? (
                    <div className="space-y-2 animate-pulse">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="h-8 bg-gray-100 dark:bg-gray-700 rounded-lg" style={{ width: `${65 + i * 7}%` }}></div>
                        ))}
                    </div>
                ) : tags.length === 0 ? (
                    <p className="text-sm text-gray-400 dark:text-gray-500">No hay categorías disponibles</p>
                ) : (
                    <div className="flex flex-col gap-1.5 max-h-[340px] overflow-y-auto pr-1">
                        {tags.map(tag => {
                            const active = selected.includes(tag.id);
                            return (
                                <button
                                    key={tag.id}
                                    onClick={() => toggle(tag.id)}
                                    className={`flex items-center gap-2.5 w-full text-left px-3 py-2 rounded-lg text-sm capitalize transition-all
                                        ${active
                                            ? 'bg-primary text-white font-medium shadow-sm'
                                            : 'text-gray-600 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-primary/10 hover:text-primary dark:hover:text-primary'
                                        }`}
                                >
                                    <span className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 border transition-all
                                        ${active
                                            ? 'bg-white/20 border-white/40'
                                            : 'border-gray-300 dark:border-gray-600'
                                        }`}>
                                        {active && <i className="fa-solid fa-check text-[9px] text-white"></i>}
                                    </span>
                                    <span className="truncate">{tag.name || tag.slug}</span>
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

        </div>
    );
}
