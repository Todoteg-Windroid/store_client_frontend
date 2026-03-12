import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Play, ChevronLeft, Search, X } from 'lucide-react';
import VideoModal from '../components/VideoModal';
import videoService from '../services/videoService';
import { parseVideoUrl } from '../utils/videoParser';

/* ─── Stream Card ─── */
function StreamCard({ video, onPlay }) {
    const [hovered, setHovered] = useState(false);
    const parsed = parseVideoUrl(video.videoUrl);
    const isDirect = parsed?.platform === 'direct';

    return (
        <div
            className="group relative flex-shrink-0 cursor-pointer"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onClick={onPlay}
        >
            {/* Poster 9:16 */}
            <div className="relative aspect-[9/16] rounded-xl overflow-hidden bg-gray-200 dark:bg-gray-900 shadow-md group-hover:shadow-2xl transition-all duration-300 group-hover:scale-[1.03] group-hover:z-10">

                {/* Thumbnail */}
                <img
                    src={video.thumbnailUrl || '/assets/images/products/product1.jpg'}
                    alt={video.username}
                    onError={(e) => { e.target.onerror = null; e.target.src = '/assets/images/products/product1.jpg'; }}
                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${hovered && parsed ? 'opacity-0' : 'opacity-100'}`}
                />

                {/* Preview en hover */}
                {hovered && parsed && (
                    isDirect ? (
                        <video
                            src={parsed.embedUrl}
                            autoPlay muted loop playsInline
                            className="absolute inset-0 w-full h-full object-cover"
                        />
                    ) : (
                        <iframe
                            src={parsed.embedUrl}
                            className="absolute inset-0 w-full h-full pointer-events-none"
                            style={{ border: 0 }}
                            allow="autoplay; encrypted-media"
                            loading="lazy"
                        />
                    )
                )}

                {/* Gradiente — siempre oscuro sobre la imagen, está bien en ambos modos */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10 pointer-events-none" />

                {/* Play overlay */}
                <div className="absolute inset-0 flex items-center justify-center z-20">
                    <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 border border-white/30">
                        <Play size={22} className="text-white ml-1" fill="white" />
                    </div>
                </div>

                {/* Info abajo — sobre imagen, siempre blanco */}
                <div className="absolute bottom-3 left-3 right-3 z-20 pointer-events-none">
                    <p className="text-white text-sm font-semibold drop-shadow truncate">{video.username}</p>
                    {video.productTitle && (
                        <p className="text-white/70 text-xs mt-0.5 truncate">{video.productTitle}</p>
                    )}
                </div>

                {/* Badge plataforma */}
                {parsed && parsed.platform !== 'direct' && parsed.platform !== 'unknown' && (
                    <div className="absolute top-2 right-2 z-20">
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/50 text-white/80 uppercase tracking-wider">
                            {parsed.platform}
                        </span>
                    </div>
                )}
            </div>

            {/* Producto vinculado — se adapta al modo */}
            {video.productTitle && (
                <Link
                    to={`/product/${video.productSlug}`}
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center gap-2 mt-2.5 px-1 group/prod"
                >
                    {video.productImage && (
                        <img
                            src={video.productImage}
                            alt={video.productTitle}
                            className="w-9 h-9 rounded-lg object-cover border border-gray-200 dark:border-white/10 flex-shrink-0"
                        />
                    )}
                    <div className="min-w-0">
                        <p className="text-xs text-gray-600 dark:text-gray-300 group-hover/prod:text-primary dark:group-hover/prod:text-white line-clamp-1 transition leading-tight">
                            {video.productTitle}
                        </p>
                        <p className="text-xs font-bold text-primary">${video.productPrice}</p>
                    </div>
                </Link>
            )}
        </div>
    );
}

/* ─── Página principal ─── */
export default function Videos() {
    const [videos, setVideos] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedVideo, setSelectedVideo] = useState(null);
    const [search, setSearch] = useState('');

    useEffect(() => {
        videoService.getAllVideos()
            .then(data => {
                setVideos(data || []);
                setFiltered(data || []);
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        const q = search.trim().toLowerCase();
        if (!q) { setFiltered(videos); return; }
        setFiltered(videos.filter(v =>
            v.username?.toLowerCase().includes(q) ||
            v.productTitle?.toLowerCase().includes(q)
        ));
    }, [search, videos]);

    const featured = videos[0] ?? null;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-white transition-colors">

            {/* ── Hero banner ── */}
            {featured && !loading && (
                <div className="relative h-[40vh] md:h-[52vh] overflow-hidden">
                    {/* Fondo: en light un overlay menos oscuro, en dark más intenso */}
                    <img
                        src={featured.thumbnailUrl || '/assets/images/banner-bg.jpeg'}
                        alt=""
                        className="absolute inset-0 w-full h-full object-cover blur-md scale-110"
                        style={{ opacity: 0.35 }}
                        onError={(e) => { e.target.onerror = null; e.target.src = '/assets/images/banner-bg.jpeg'; }}
                    />
                    {/* Light: gradiente claro hacia arriba; dark: gris-950 hacia arriba */}
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-50 dark:from-gray-950 via-gray-50/70 dark:via-gray-950/60 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-r from-gray-50/90 dark:from-gray-950/80 to-transparent" />

                    {/* Contenido */}
                    <div className="relative z-10 h-full flex items-end pb-10 px-6 md:px-10 container mx-auto">
                        <div className="max-w-xl">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-primary/10 dark:bg-primary/20 text-primary border border-primary/25 dark:border-primary/30 px-3 py-1 rounded-full mb-3">
                                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                                Reseñas en video
                            </span>
                            <h1 className="text-3xl md:text-5xl font-bold leading-tight mb-3 text-gray-900 dark:text-white">
                                Lo que dicen<br />
                                <span className="text-primary">nuestros clientes</span>
                            </h1>
                            <p className="text-gray-500 dark:text-gray-400 text-sm md:text-base mb-5">
                                {videos.length} video{videos.length !== 1 ? 's' : ''} de reseñas reales de productos
                            </p>
                            <button
                                onClick={() => setSelectedVideo(featured)}
                                className="inline-flex items-center gap-2 bg-gray-900 dark:bg-white text-white dark:text-gray-950 font-bold text-sm px-6 py-2.5 rounded-full hover:bg-gray-700 dark:hover:bg-gray-100 transition active:scale-95 shadow-md"
                            >
                                <Play size={16} fill="currentColor" />
                                Ver destacado
                            </button>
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
                    <span className="text-xs text-gray-700 dark:text-gray-300 font-medium">Videos</span>

                    <div className="ml-auto relative w-full max-w-xs">
                        <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none" />
                        <input
                            type="text"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Buscar por usuario o producto…"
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

            {/* ── Grid de videos ── */}
            <div className="container mx-auto px-6 py-10">

                {loading ? (
                    <div className="flex justify-center items-center py-24">
                        <div className="w-10 h-10 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="text-center py-24">
                        <Play size={48} className="text-gray-300 dark:text-gray-700 mx-auto mb-4" />
                        <p className="text-gray-500 dark:text-gray-400 text-lg font-medium">
                            {search ? 'No hay videos que coincidan con tu búsqueda' : 'No hay videos disponibles aún'}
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
                            {filtered.length} video{filtered.length !== 1 ? 's' : ''}
                            {search ? ` para "${search}"` : ''}
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
                            {filtered.map(video => (
                                <StreamCard
                                    key={video.id}
                                    video={video}
                                    onPlay={() => setSelectedVideo(video)}
                                />
                            ))}
                        </div>
                    </>
                )}
            </div>

            {/* Modal */}
            {selectedVideo && (
                <VideoModal video={selectedVideo} onClose={() => setSelectedVideo(null)} />
            )}
        </div>
    );
}
