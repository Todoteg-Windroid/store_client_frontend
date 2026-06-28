import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import ProductCard from '../components/ProductCard';
import collectionService from '../services/collectionService';
import productService from '../services/productService';

// ── Skeleton Loader ──────────────────────────────────────────────────────────
function HeroSkeleton() {
    return (
        <div className="relative w-full h-[70vh] min-h-[480px] bg-gray-200 dark:bg-gray-800 animate-pulse">
            <div className="absolute bottom-0 left-0 right-0 p-8 md:p-16">
                <div className="h-3 w-32 bg-gray-300 dark:bg-gray-700 rounded mb-6"></div>
                <div className="h-10 w-2/3 bg-gray-300 dark:bg-gray-700 rounded mb-4"></div>
                <div className="h-4 w-1/2 bg-gray-300 dark:bg-gray-700 rounded"></div>
            </div>
        </div>
    );
}

function ProductGridSkeleton() {
    return (
        <div className="grid md:grid-cols-3 grid-cols-2 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-white dark:bg-gray-800 rounded-lg overflow-hidden border border-gray-100 dark:border-gray-700 animate-pulse">
                    <div className="w-full h-56 bg-gray-200 dark:bg-gray-700"></div>
                    <div className="p-3 space-y-2">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                    </div>
                </div>
            ))}
        </div>
    );
}

// ── Not Found State ──────────────────────────────────────────────────────────
function NotFoundState() {
    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center px-4">
            <div className="text-center max-w-md">
                <div className="relative mb-8">
                    <div className="text-[120px] font-black text-gray-100 dark:text-gray-800 leading-none select-none">
                        404
                    </div>
                    <i className="fa-solid fa-layer-group absolute inset-0 flex items-center justify-center text-5xl text-gray-300 dark:text-gray-600"
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}></i>
                </div>
                <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-3">
                    Colección no encontrada
                </h2>
                <p className="text-gray-500 dark:text-gray-400 mb-8 text-sm leading-relaxed">
                    Esta colección no existe o ya no está disponible.
                </p>
                <Link
                    to="/"
                    className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary-600 transition font-medium text-sm">
                    <i className="fa-solid fa-house text-xs"></i>
                    Volver al inicio
                </Link>
            </div>
        </div>
    );
}

// ── Empty Products State ─────────────────────────────────────────────────────
function EmptyProductsState() {
    return (
        <div className="col-span-3 text-center py-20">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-100 dark:bg-gray-800 mb-5">
                <i className="fa-solid fa-box-open text-3xl text-gray-300 dark:text-gray-600"></i>
            </div>
            <p className="text-gray-400 dark:text-gray-500 text-base font-medium">
                No hay productos en esta colección
            </p>
        </div>
    );
}

// ── Main Page ────────────────────────────────────────────────────────────────
export default function Collection() {
    const { slug } = useParams();

    const [collection, setCollection] = useState(null);
    const [products, setProducts] = useState([]);
    const [totalPages, setTotalPages] = useState(1);
    const [currentPage, setCurrentPage] = useState(0);
    const [loading, setLoading] = useState(true);
    const [productsLoading, setProductsLoading] = useState(false);
    const [notFound, setNotFound] = useState(false);
    const [sortOverride, setSortOverride] = useState('');

    // ── Scroll to top on slug change ─────────────────────────────────────────
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'instant' });
    }, [slug]);

    // ── Fetch collection ─────────────────────────────────────────────────────
    useEffect(() => {
        if (!slug) return;
        setLoading(true);
        setNotFound(false);
        setCollection(null);
        setProducts([]);
        setCurrentPage(0);

        collectionService.getCollectionBySlug(slug)
            .then(data => setCollection(data))
            .catch(() => setNotFound(true))
            .finally(() => setLoading(false));
    }, [slug]);

    // ── Fetch products when collection or page changes ────────────────────────
    useEffect(() => {
        if (!collection) return;

        const filters = collection.filters || {};
        const effectiveSort = sortOverride || filters.sort || '';

        const loadProducts = async () => {
            setProductsLoading(true);
            try {
                const data = await productService.getAllProducts(
                    currentPage,
                    12,
                    '',
                    filters.tagNames || [],
                    effectiveSort,
                    filters.minPrice ?? null,
                    filters.maxPrice ?? null,
                    filters.type ?? null
                );
                setProducts(data.content || data || []);
                setTotalPages(data.totalPages || 1);
            } catch {
                setProducts([]);
                setTotalPages(1);
            } finally {
                setProductsLoading(false);
            }
        };

        loadProducts();
    }, [collection, currentPage, sortOverride]);

    // ── Reset page when sort changes ─────────────────────────────────────────
    const handleSortChange = (value) => {
        setSortOverride(value);
        setCurrentPage(0);
    };

    // ── States ───────────────────────────────────────────────────────────────
    if (notFound) return <NotFoundState />;

    if (loading) {
        return (
            <div className="bg-gray-50 dark:bg-gray-900 min-h-screen">
                <HeroSkeleton />
                <div className="container pt-10 pb-16">
                    <ProductGridSkeleton />
                </div>
            </div>
        );
    }

    if (!collection) return null;

    const effectiveSort = sortOverride || collection.filters?.sort || '';
    const totalProductsNote = `${products.length > 0 || totalPages > 1 ? 'Productos' : 'Colección'}`;

    return (
        <div className="bg-gray-50 dark:bg-gray-900 min-h-screen">

            {/* ── Hero ──────────────────────────────────────────────────────── */}
            <div className="relative w-full h-[65vh] min-h-[440px] overflow-hidden">
                {/* Background image */}
                {collection.heroImageUrl ? (
                    <img
                        src={collection.heroImageUrl}
                        alt={collection.title}
                        className="absolute inset-0 w-full h-full object-cover"
                        onError={(e) => { e.target.style.display = 'none'; }}
                    />
                ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-gray-900 dark:from-gray-950 dark:to-black" />
                )}

                {/* Gradient overlay — bottom-heavy for readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

                {/* Subtle vignette edges */}
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_50%,rgba(0,0,0,0.4)_100%)]" />

                {/* Breadcrumb — top-left */}
                <div className="absolute top-0 left-0 right-0 px-6 md:px-16 pt-6">
                    <nav className="flex items-center gap-2 text-xs text-white/60">
                        <Link to="/" className="hover:text-white transition-colors duration-200 flex items-center gap-1.5">
                            <i className="fa-solid fa-house text-[10px]"></i>
                            <span>Inicio</span>
                        </Link>
                        <i className="fa-solid fa-chevron-right text-[8px] text-white/40"></i>
                        <span className="text-white/60">Colecciones</span>
                        <i className="fa-solid fa-chevron-right text-[8px] text-white/40"></i>
                        <span className="text-white font-medium truncate max-w-[200px]">{collection.title}</span>
                    </nav>
                </div>

                {/* Hero content — bottom-left */}
                <div className="absolute bottom-0 left-0 right-0 px-6 md:px-16 pb-12">
                    <div className="max-w-3xl">
                        <h1 className="text-4xl md:text-6xl font-black text-white leading-none tracking-tight mb-4 drop-shadow-lg">
                            {collection.title}
                        </h1>
                        {collection.description && (
                            <p className="text-base md:text-lg text-white/75 font-light max-w-xl leading-relaxed">
                                {collection.description}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* ── Sticky toolbar ────────────────────────────────────────────── */}
            <div className="sticky top-0 z-20 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-b border-gray-200 dark:border-gray-700 shadow-sm">
                <div className="container flex items-center justify-between py-3 gap-4">
                    {/* Left: title + count */}
                    <div className="flex items-center gap-3 min-w-0">
                        <span className="font-semibold text-gray-800 dark:text-gray-100 text-sm truncate">
                            {collection.title}
                        </span>
                        {!productsLoading && (
                            <span className="text-xs text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full whitespace-nowrap">
                                {totalProductsNote}
                            </span>
                        )}
                    </div>

                    {/* Right: sort selector */}
                    <select
                        value={effectiveSort}
                        onChange={(e) => handleSortChange(e.target.value)}
                        className="text-sm text-gray-700 dark:text-gray-200 py-1.5 px-3 border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 rounded focus:ring-1 focus:ring-primary focus:border-primary focus:outline-none flex-shrink-0">
                        <option value="">Ordenar por</option>
                        <option value="latest">Más recientes</option>
                        <option value="price-low">Precio: menor a mayor</option>
                        <option value="price-high">Precio: mayor a menor</option>
                    </select>
                </div>
            </div>

            {/* ── Product grid ──────────────────────────────────────────────── */}
            <div className="container pt-10 pb-16">
                {productsLoading ? (
                    <ProductGridSkeleton />
                ) : (
                    <>
                        <div className="grid md:grid-cols-3 grid-cols-2 gap-4">
                            {products.length > 0
                                ? products.map(p => <ProductCard key={p.id} product={p} />)
                                : <EmptyProductsState />
                            }
                        </div>

                        {/* ── Pagination ── */}
                        {totalPages > 1 && (
                            <div className="flex justify-center items-center mt-8 gap-2">
                                <button
                                    onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
                                    disabled={currentPage === 0}
                                    className="px-4 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded hover:border-primary hover:text-primary transition disabled:opacity-40">
                                    <i className="fa-solid fa-chevron-left mr-1"></i> Anterior
                                </button>
                                <span className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400">
                                    {currentPage + 1} / {totalPages}
                                </span>
                                <button
                                    onClick={() => setCurrentPage(p => Math.min(totalPages - 1, p + 1))}
                                    disabled={currentPage >= totalPages - 1}
                                    className="px-4 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded hover:border-primary hover:text-primary transition disabled:opacity-40">
                                    Siguiente <i className="fa-solid fa-chevron-right ml-1"></i>
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
