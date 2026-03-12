import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import VideoReelCard from './VideoReelCard';
import VideoModal from './VideoModal';
import videoService from '../services/videoService';

const PREVIEW_LIMIT = 6;

export default function VideoReelsSection() {
    const [videos, setVideos] = useState([]);
    const [selectedVideo, setSelectedVideo] = useState(null);
    const scrollContainerRef = useRef(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(true);

    useEffect(() => {
        videoService.getAllVideos()
            .then(data => setVideos(data || []))
            .catch(() => {});
    }, []);

    const checkScroll = () => {
        const el = scrollContainerRef.current;
        if (el) {
            setCanScrollLeft(el.scrollLeft > 0);
            setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10);
        }
    };

    const scroll = (direction) => {
        const el = scrollContainerRef.current;
        if (el) {
            const amount = 320;
            el.scrollBy({ left: direction === 'left' ? -amount : amount, behavior: 'smooth' });
            setTimeout(checkScroll, 400);
        }
    };

    useEffect(() => {
        const el = scrollContainerRef.current;
        if (el) {
            el.addEventListener('scroll', checkScroll);
            checkScroll();
            return () => el.removeEventListener('scroll', checkScroll);
        }
    }, [videos]);

    if (videos.length === 0) return null;

    const preview = videos.slice(0, PREVIEW_LIMIT);
    const hasMore = videos.length > PREVIEW_LIMIT;

    return (
        <section className="py-16 bg-white dark:bg-gray-900 relative overflow-hidden">
            <div className="container mx-auto px-6">
                <div className="mb-8 flex items-end justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Destacados en <span className="text-primary">videos</span>
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            Mirá lo que nuestros clientes están compartiendo
                        </p>
                    </div>
                    {hasMore && (
                        <Link
                            to="/videos"
                            className="hidden md:flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-600 transition shrink-0"
                        >
                            Ver todos
                            <ChevronRight size={16} />
                        </Link>
                    )}
                </div>

                <div className="relative">
                    {/* Scroll Left */}
                    {canScrollLeft && (
                        <button
                            onClick={() => scroll('left')}
                            className="absolute left-0 top-1/2 -translate-y-1/2 z-30 w-12 h-12 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-full shadow-xl flex items-center justify-center hover:bg-white dark:hover:bg-gray-800 transition-all hover:scale-110 pointer-events-auto"
                        >
                            <ChevronLeft size={24} className="text-gray-700 dark:text-gray-200" />
                        </button>
                    )}
                    {/* Scroll Right */}
                    {canScrollRight && (
                        <button
                            onClick={() => scroll('right')}
                            className="absolute right-0 top-1/2 -translate-y-1/2 z-30 w-12 h-12 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-full shadow-xl flex items-center justify-center hover:bg-white dark:hover:bg-gray-800 transition-all hover:scale-110 pointer-events-auto"
                        >
                            <ChevronRight size={24} className="text-gray-700 dark:text-gray-200" />
                        </button>
                    )}

                    {/* Scrollable Container */}
                    <div
                        ref={scrollContainerRef}
                        className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory"
                        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                    >
                        {preview.map((video) => (
                            <VideoReelCard key={video.id} video={video} onVideoClick={() => setSelectedVideo(video)} />
                        ))}

                        {/* "Ver todos" card al final del carrusel */}
                        {hasMore && (
                            <div className="w-[280px] md:w-[300px] flex-shrink-0 snap-start self-stretch">
                                <Link
                                    to="/videos"
                                    className="flex flex-col items-center justify-center h-full min-h-[420px] aspect-[9/16] rounded-2xl bg-gray-100 dark:bg-gray-800 border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-primary dark:hover:border-primary hover:bg-primary/5 dark:hover:bg-primary/10 transition-all group"
                                >
                                    <div className="w-16 h-16 rounded-full bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center mb-4 transition">
                                        <Play size={28} className="text-primary ml-1" fill="currentColor" />
                                    </div>
                                    <p className="text-base font-bold text-gray-700 dark:text-gray-200 group-hover:text-primary transition">
                                        Ver todos los videos
                                    </p>
                                    <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                                        {videos.length} reseñas disponibles
                                    </p>
                                </Link>
                            </div>
                        )}
                    </div>
                </div>

                {/* Mobile: botón Ver todos debajo */}
                {hasMore && (
                    <div className="flex justify-center mt-8 md:hidden">
                        <Link
                            to="/videos"
                            className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white text-sm font-semibold rounded-full hover:bg-primary-600 transition"
                        >
                            <Play size={14} fill="white" />
                            Ver todos los videos
                        </Link>
                    </div>
                )}
            </div>

            {/* Video Modal */}
            {selectedVideo && (
                <VideoModal video={selectedVideo} onClose={() => setSelectedVideo(null)} />
            )}
        </section>
    );
}
