import { useState, useEffect } from 'react';
import productService from '../services/productService';

export default function Sidebar({ onFilterChange, selectedTags = [] }) {
    const [tags, setTags] = useState([]);
    const [selected, setSelected] = useState(selectedTags);
    const [loading, setLoading] = useState(true);

    // Precio
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');

    // Tipo
    const [type, setType] = useState('');

    useEffect(() => {
        productService.getAllTags()
            .then(data => setTags(data || []))
            .catch(() => setTags([]))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => setSelected(selectedTags), [selectedTags]);

    const emitChange = ({ tags: nextTags = selected, min = minPrice, max = maxPrice, t = type } = {}) => {
        onFilterChange?.({
            tags: nextTags,
            minPrice: min !== '' ? Number(min) : null,
            maxPrice: max !== '' ? Number(max) : null,
            type: t || null,
        });
    };

    const toggle = (tagId) => {
        const next = selected.includes(tagId)
            ? selected.filter(id => id !== tagId)
            : [...selected, tagId];
        setSelected(next);
        emitChange({ tags: next });
    };

    const handleApplyPrice = () => {
        emitChange({ min: minPrice, max: maxPrice });
    };

    const handleTypeChange = (e) => {
        const val = e.target.value;
        setType(val);
        emitChange({ t: val });
    };

    const clear = () => {
        setSelected([]);
        setMinPrice('');
        setMaxPrice('');
        setType('');
        onFilterChange?.({ tags: [], minPrice: null, maxPrice: null, type: null });
    };

    const hasFilters = selected.length > 0 || minPrice !== '' || maxPrice !== '' || type !== '';

    return (
        <div className="col-span-1 hidden md:flex flex-col gap-4">

            {/* ── Categorías ── */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow px-5 py-4">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200 uppercase tracking-widest">
                        Categorías
                    </h3>
                    {selected.length > 0 && (
                        <button
                            onClick={() => {
                                setSelected([]);
                                emitChange({ tags: [] });
                            }}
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

            {/* ── Precio ── */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow px-5 py-4">
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200 uppercase tracking-widest mb-4">
                    Precio
                </h3>
                <div className="flex flex-col gap-2">
                    <input
                        type="number"
                        min="0"
                        placeholder="Mínimo"
                        value={minPrice}
                        onChange={e => setMinPrice(e.target.value)}
                        className="w-full text-sm px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <input
                        type="number"
                        min="0"
                        placeholder="Máximo"
                        value={maxPrice}
                        onChange={e => setMaxPrice(e.target.value)}
                        className="w-full text-sm px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <button
                        onClick={handleApplyPrice}
                        className="w-full text-sm py-2 px-3 bg-primary text-white rounded-lg hover:bg-primary-600 transition font-medium"
                    >
                        Aplicar
                    </button>
                    {(minPrice !== '' || maxPrice !== '') && (
                        <button
                            onClick={() => { setMinPrice(''); setMaxPrice(''); emitChange({ min: '', max: '' }); }}
                            className="w-full text-xs py-1.5 text-gray-400 dark:text-gray-500 hover:text-danger dark:hover:text-danger transition"
                        >
                            <i className="fa-solid fa-xmark text-[10px] mr-1"></i>Limpiar precio
                        </button>
                    )}
                </div>
            </div>

            {/* ── Tipo ── */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow px-5 py-4">
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200 uppercase tracking-widest mb-4">
                    Tipo
                </h3>
                <div className="flex flex-col gap-1.5">
                    {[
                        { value: '', label: 'Todos' },
                        { value: 'product', label: 'Producto' },
                        { value: 'service', label: 'Servicio' },
                    ].map(opt => (
                        <button
                            key={opt.value}
                            onClick={() => handleTypeChange({ target: { value: opt.value } })}
                            className={`flex items-center gap-2.5 w-full text-left px-3 py-2 rounded-lg text-sm transition-all
                                ${type === opt.value
                                    ? 'bg-primary text-white font-medium shadow-sm'
                                    : 'text-gray-600 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-primary/10 hover:text-primary dark:hover:text-primary'
                                }`}
                        >
                            <span className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 border transition-all
                                ${type === opt.value
                                    ? 'bg-white/20 border-white/40'
                                    : 'border-gray-300 dark:border-gray-600'
                                }`}>
                                {type === opt.value && <span className="w-2 h-2 rounded-full bg-white"></span>}
                            </span>
                            {opt.label}
                        </button>
                    ))}
                </div>
            </div>

        </div>
    );
}
