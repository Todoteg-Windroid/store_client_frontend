import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Search, X, ExternalLink } from 'lucide-react';
import bannerService from '../services/bannerService';

const PAGE_SIZE = 12;

/* ─── Banner Card full ─── */
function BannerCard({ banner }) {
    const Tag = banner.linkUrl ? 'a' : 'div';
    const linkProps = banner.linkUrl ? { href: banner.linkUrl, target: '_blank', rel: 'noopener noreferrer' } : {};

    return (
        <Tag
            {...linkProps}
            className="group relative overflow-hidden rounded-2xl bg-gray-200 dark:bg-gray-800 shadow-md hover:shadow-2xl transition-all duration-300 block aspect-[4/3]"
        >
            {/* Background image */}
            <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
                style={{ backgroundImage: `url('${banner.imageUrl}')` }}
            />

            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/5" />

            {/* Product badge */}
            {banner.productTitle && (
                <div className="absolute top-3 left-3 z-10">
                    <span className="inline-flex items-center gap-1.5 bg-white/95 dark:bg-gray-900/90 text-gray-800 dark:text-gray-100 text-xs font-semibold px-2.5 py-1 rounded-full shadow backdrop-blur-sm">
                        <i className="fa-solid fa-tag text-[9px] text-primary"></i>
                        {banner.productTitle}
                    </span>
                </div>
            )}

            {/* External link badge */}
            {banner.linkUrl && (
                <div className="absolute top-3 right-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <span className="inline-flex items-center justify-center w-7 h-7 bg-white/90 backdrop-blur-sm rounded-full shadow">
                        <ExternalLink size={13} className="text-gray-700" />
                    </span>
                </div>
            )}

            {/* Text overlay */}
            <div className="absolute bottom-0 left-0 right-0 z-10 p-5">
                {banner.subtitle && (
                    <p className="text-white/70 text-xs font-medium uppercase tracking-wider mb-1 line-clamp-1">
                        {banner.subtitle}
                    </p>
                )}
                <h3 className="text-white font-bold text-lg leading-tight drop-shadow line-clamp-2">
                    {banner.title}
                </h3>
                {banner.linkUrl && (
                    <span className="inline-flex items-center gap-1.5 mt-3 text-xs font-bold text-white border border-white/60 hover:bg-white hover:text-gray-900 px-3 py-1.5 rounded-full transition-all duration-200 backdrop-blur-sm">
                        Ver más
                        <i className="fa-solid fa-arrow-right text-[9px]"></i>
                    </span>
                )}
            </div>
        </Tag>
    );
}

/* ─── Página principal ─── */
export default function Banners() {
    const [banners, setBanners] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);

    useEffect(() => {
        bannerService.getAllBanners()
            .then(data => {
                setBanners(data || []);
                setFiltered(data || []);
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        const q = search.trim().toLowerCase();
        setPage(1); // reset a página 1 al filtrar
        if (!q) { setFiltered(banners); return; }
        setFiltered(banners.filter(b =>
            b.title?.toLowerCase().includes(q) ||
            b.subtitle?.toLowerCase().includes(q) ||
            b.productTitle?.toLowerCase().includes(q)
        ));
    }, [search, banners]);

    const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
    const paginated = useMemo(
        () => filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
        [filtered, page]
    );

    const featured = banners[0] ?? null;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-white transition-colors">

            {/* ── Hero banner ── */}
            {featured && !loading && (
                <div className="relative h-[38vh] md:h-[48vh] overflow-hidden">
                    <div
                        className="absolute inset-0 bg-cover bg-center scale-110 blur-md"
                        style={{ backgroundImage: `url('${featured.imageUrl}')`, opacity: 0.35 }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-50 dark:from-gray-950 via-gray-50/70 dark:via-gray-950/60 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-r from-gray-50/90 dark:from-gray-950/80 to-transparent" />

                    <div className="relative z-10 h-full flex items-end pb-10 px-6 md:px-10 container mx-auto">
                        <div className="max-w-xl">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-primary/10 dark:bg-primary/20 text-primary border border-primary/25 dark:border-primary/30 px-3 py-1 rounded-full mb-3">
                                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                                Promociones y colecciones
                            </span>
                            <h1 className="text-3xl md:text-5xl font-bold leading-tight mb-3 text-gray-900 dark:text-white">
                                Ofertas y novedades<br />
                                <span className="text-primary">que no te podés perder</span>
                            </h1>
                            <p className="text-gray-500 dark:text-gray-400 text-sm md:text-base">
                                {banners.length} promoción{banners.length !== 1 ? 'es' : ''} activa{banners.length !== 1 ? 's' : ''}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Barra sticky: breadcrumb + búsqueda ── */}
            <div className="sticky top-0 z-30 bg-gray-50/90 dark:bg-gray-950/85 backdrop-blur-md border-b border-gray-200 dark:border-white/5">
                <div className="container mx-auto px-6 py-3 flex items-center gap-4">
                    <Link
                        to="/"
                        className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition shrink-0"
                    >
                        <ChevronLeft size={14} />
                        Inicio
                    </Link>
                    <span className="text-gray-300 dark:text-gray-700 text-xs">/</span>
                    <span className="text-xs text-gray-700 dark:text-gray-300 font-medium">Banners</span>

                    <div className="ml-auto relative w-full max-w-xs">
                        <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none" />
                        <input
                            type="text"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Buscar por título o producto…"
                            className="w-full pl-8 pr-8 py-1.5 text-xs bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-full text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-primary/60 focus:ring-1 focus:ring-primary/20 transition"
                        />
                        {search && (
                            <button
                                onClick={() => setSearch('')}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-white transition"
                            >
                                <X size={12} />
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* ── Grid de banners ── */}
            <div className="container mx-auto px-6 py-10">
                {loading ? (
                    <div className="flex justify-center items-center py-24">
                        <div className="w-10 h-10 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="text-center py-24">
                        <i className="fa-regular fa-image text-5xl text-gray-300 dark:text-gray-700 mb-4 block"></i>
                        <p className="text-gray-500 dark:text-gray-400 text-lg font-medium">
                            {search ? 'No hay banners que coincidan con tu búsqueda' : 'No hay banners disponibles aún'}
                        </p>
                        {search && (
                            <button onClick={() => setSearch('')} className="mt-4 text-primary text-sm hover:underline">
                                Limpiar búsqueda
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mb-6">
                            Mostrando {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} de {filtered.length} promoción{filtered.length !== 1 ? 'es' : ''}
                            {search ? ` para "${search}"` : ''}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                            {paginated.map(banner => (
                                <BannerCard key={banner.id} banner={banner} />
                            ))}
                        </div>

                        {/* ── Paginación ── */}
                        {totalPages > 1 && (
                            <div className="flex items-center justify-center gap-3 mt-12">
                                <button
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                    className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-700 dark:text-gray-300 hover:border-primary hover:text-primary disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                                >
                                    <ChevronLeft size={14} />
                                    Anterior
                                </button>

                                <div className="flex items-center gap-1.5">
                                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                                        <button
                                            key={n}
                                            onClick={() => setPage(n)}
                                            className={`w-8 h-8 rounded-full text-xs font-bold transition-all ${
                                                n === page
                                                    ? 'bg-primary text-white shadow-md'
                                                    : 'bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400 hover:border-primary hover:text-primary'
                                            }`}
                                        >
                                            {n}
                                        </button>
                                    ))}
                                </div>

                                <button
                                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                    disabled={page === totalPages}
                                    className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-700 dark:text-gray-300 hover:border-primary hover:text-primary disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                                >
                                    Siguiente
                                    <ChevronRight size={14} />
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
