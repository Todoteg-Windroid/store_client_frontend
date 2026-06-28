import { useSearchParams } from 'react-router-dom';
import { useState, useEffect, useMemo } from 'react';
import Breadcrumb from '../components/Breadcrumb';
import Sidebar from '../components/Sidebar';
import ProductCard from '../components/ProductCard';
import productService from '../services/productService';

export default function Shop() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [searchQuery, setSearchQuery] = useState('');
    const [tags, setTags] = useState([]);
    const [selectedTagNames, setSelectedTagNames] = useState([]);
    const [showOutOfStock, setShowOutOfStock] = useState(false);
    const [sortBy, setSortBy] = useState('');
    const [minPrice, setMinPrice] = useState(null);
    const [maxPrice, setMaxPrice] = useState(null);
    const [productType, setProductType] = useState(null);

    // Scroll al top cuando se navega desde una categoría en Home
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'instant' });
    }, []);

    useEffect(() => {
        productService.getAllTags().then(d => setTags(d || [])).catch(() => {});
    }, []);

    // Sync URL → state
    useEffect(() => {
        if (tags.length === 0) return;
        const search = searchParams.get('search') || '';
        const catParam = searchParams.get('categories') || searchParams.get('category') || '';
        setSearchQuery(search);
        if (catParam) {
            const catNames = catParam.split(',').map(c => decodeURIComponent(c.trim()));
            const matched = catNames.filter(cn => tags.some(t => t.name?.toLowerCase() === cn.toLowerCase()));
            setSelectedTagNames(matched.length > 0 ? matched : []);
        } else {
            setSelectedTagNames([]);
        }
    }, [searchParams, tags]);

    useEffect(() => {
        loadProducts();
    }, [currentPage, searchQuery, selectedTagNames, sortBy, minPrice, maxPrice, productType]);

    const loadProducts = async () => {
        try {
            setLoading(true); setError(null);
            const data = await productService.getAllProducts(currentPage, 12, searchQuery, selectedTagNames, sortBy, minPrice, maxPrice, productType);
            setProducts(data.content || data || []);
            setTotalPages(data.totalPages || 1);
        } catch {
            setError('Error al cargar los productos.');
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    const updateURL = (names, search) => {
        const params = {};
        if (names.length > 0) params.categories = names.join(',');
        if (search) params.search = search;
        setSearchParams(params, { replace: true });
    };

    const handleFilterChange = ({ tags: tagIds, minPrice: min, maxPrice: max, type }) => {
        const names = tagIds.map(id => tags.find(t => t.id === id)?.name).filter(Boolean);
        setSelectedTagNames(names);
        setMinPrice(min ?? null);
        setMaxPrice(max ?? null);
        setProductType(type ?? null);
        setCurrentPage(0);
        setShowOutOfStock(false);
        updateURL(names, searchQuery);
    };

    const clearAll = () => {
        setSearchQuery('');
        setSelectedTagNames([]);
        setMinPrice(null);
        setMaxPrice(null);
        setProductType(null);
        setSearchParams({}, { replace: true });
        setCurrentPage(0);
        setShowOutOfStock(false);
    };

    const hasActiveFilters = searchQuery || selectedTagNames.length > 0 || minPrice != null || maxPrice != null || productType != null;
    const hasOutOfStock = products.some(p => p.stock != null && p.stock <= 0);
    const filtered = showOutOfStock ? products : products.filter(p => p.stock == null || p.stock > 0);

    return (
        <div className="bg-gray-50 dark:bg-gray-900 min-h-screen">
            <Breadcrumb items={[
                { label: 'Inicio', path: '/', icon: 'fa-solid fa-house text-primary' },
                { label: 'Productos' }
            ]} />

            <div className="container grid md:grid-cols-4 grid-cols-1 gap-6 pt-6 pb-16 items-start">
                <Sidebar
                    onFilterChange={handleFilterChange}
                    selectedTags={selectedTagNames.map(n => tags.find(t => t.name === n)?.id).filter(Boolean)}
                />

                <div className="col-span-3">
                    {/* Toolbar */}
                    <div className="flex items-center flex-wrap gap-2 mb-5">
                        <select
                            onChange={(e) => setSortBy(e.target.value)}
                            value={sortBy}
                            className="text-sm text-gray-700 dark:text-gray-200 py-2 px-3 border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 rounded focus:ring-1 focus:ring-primary focus:border-primary focus:outline-none">
                            <option value="">Ordenar por</option>
                            <option value="price-low">Precio: menor a mayor</option>
                            <option value="price-high">Precio: mayor a menor</option>
                            <option value="latest">Últimos productos</option>
                        </select>

                        {hasOutOfStock && (
                            <button
                                onClick={() => setShowOutOfStock(v => !v)}
                                className={`flex items-center gap-2 text-sm px-3 py-2 rounded border transition ${
                                    showOutOfStock
                                        ? 'bg-primary text-white border-primary'
                                        : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:border-primary hover:text-primary dark:hover:text-primary'
                                }`}>
                                <i className={`fa-solid ${showOutOfStock ? 'fa-eye' : 'fa-eye-slash'} text-xs`}></i>
                                {showOutOfStock ? 'Viendo agotados' : 'Mostrar agotados'}
                            </button>
                        )}

                        {hasActiveFilters && (
                            <div className="flex items-center gap-1.5 flex-wrap border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 rounded px-3 py-1.5">
                                {selectedTagNames.map(name => (
                                    <span key={name} className="inline-flex items-center gap-1 px-2.5 py-1 bg-primary-50 dark:bg-primary/20 text-primary text-xs rounded-full border border-primary-100 dark:border-primary/30 capitalize">
                                        {name}
                                        <button
                                            onClick={() => {
                                                const next = selectedTagNames.filter(n => n !== name);
                                                setSelectedTagNames(next);
                                                setCurrentPage(0);
                                                updateURL(next, searchQuery);
                                            }}
                                            className="hover:text-danger transition leading-none">
                                            <i className="fa-solid fa-xmark text-[10px]"></i>
                                        </button>
                                    </span>
                                ))}
                                {(minPrice != null || maxPrice != null) && (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-primary-50 dark:bg-primary/20 text-primary text-xs rounded-full border border-primary-100 dark:border-primary/30">
                                        <i className="fa-solid fa-tag text-[9px]"></i>
                                        {minPrice != null && maxPrice != null
                                            ? `$${minPrice} – $${maxPrice}`
                                            : minPrice != null
                                                ? `desde $${minPrice}`
                                                : `hasta $${maxPrice}`
                                        }
                                        <button onClick={() => { setMinPrice(null); setMaxPrice(null); setCurrentPage(0); }} className="hover:text-danger transition leading-none">
                                            <i className="fa-solid fa-xmark text-[10px]"></i>
                                        </button>
                                    </span>
                                )}
                                {productType && (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-primary-50 dark:bg-primary/20 text-primary text-xs rounded-full border border-primary-100 dark:border-primary/30">
                                        <i className="fa-solid fa-filter text-[9px]"></i>
                                        {productType === 'product' ? 'Producto' : 'Servicio'}
                                        <button onClick={() => { setProductType(null); setCurrentPage(0); }} className="hover:text-danger transition leading-none">
                                            <i className="fa-solid fa-xmark text-[10px]"></i>
                                        </button>
                                    </span>
                                )}
                                {searchQuery && (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-primary-50 dark:bg-primary/20 text-primary text-xs rounded-full border border-primary-100 dark:border-primary/30">
                                        <i className="fa-solid fa-magnifying-glass text-[9px]"></i>
                                        "{searchQuery}"
                                        <button onClick={clearAll} className="hover:text-danger transition leading-none">
                                            <i className="fa-solid fa-xmark text-[10px]"></i>
                                        </button>
                                    </span>
                                )}
                                <button onClick={clearAll} className="text-xs text-gray-400 dark:text-gray-500 hover:text-danger dark:hover:text-danger transition ml-1">
                                    Limpiar todo
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Content */}
                    {loading ? (
                        <div className="flex justify-center py-20">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
                        </div>
                    ) : error ? (
                        <div className="bg-red-50 border border-red-200 text-danger px-4 py-3 rounded text-sm">{error}</div>
                    ) : (
                        <>
                            <div className="grid md:grid-cols-3 grid-cols-2 gap-4">
                                {filtered.length > 0
                                    ? filtered.map(p => <ProductCard key={p.id} product={p} />)
                                    : (
                                        <div className="col-span-3 text-center py-20 text-gray-500">
                                            <i className="fa-solid fa-box-open text-4xl mb-3 block text-gray-300"></i>
                                            No se encontraron productos
                                        </div>
                                    )
                                }
                            </div>

                            {totalPages > 1 && (
                                <div className="flex justify-center items-center mt-8 gap-2">
                                    <button
                                        onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
                                        disabled={currentPage === 0}
                                        className="px-4 py-2 text-sm bg-white border border-gray-200 text-gray-700 rounded hover:border-primary hover:text-primary transition disabled:opacity-40">
                                        <i className="fa-solid fa-chevron-left mr-1"></i> Anterior
                                    </button>
                                    <span className="px-4 py-2 text-sm text-gray-600">
                                        {currentPage + 1} / {totalPages}
                                    </span>
                                    <button
                                        onClick={() => setCurrentPage(p => Math.min(totalPages - 1, p + 1))}
                                        disabled={currentPage >= totalPages - 1}
                                        className="px-4 py-2 text-sm bg-white border border-gray-200 text-gray-700 rounded hover:border-primary hover:text-primary transition disabled:opacity-40">
                                        Siguiente <i className="fa-solid fa-chevron-right ml-1"></i>
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
