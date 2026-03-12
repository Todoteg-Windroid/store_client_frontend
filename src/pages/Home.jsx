import { Link } from 'react-router-dom';
import { useState, useEffect, useRef, useCallback } from 'react';
import ProductCard from '../components/ProductCard';
import VideoReelsSection from '../components/VideoReelsSection';
import EditorialBannersSection from '../components/EditorialBannersSection';
import productService from '../services/productService';

const SLIDES = [
    {
        bg: '/assets/images/banner-bg.jpeg',
        badge: 'Nuevos ingresos',
        title: 'Las mejores\ncolecciones\npara vos',
        sub: 'Encontrá todo lo que necesitás con los mejores precios y envío a todo el país.',
        cta: 'Comprar Ahora',
        accent: 'from-primary/80 via-primary/40 to-transparent',
        tag: null,
    },
    {
        bg: '/assets/images/category/category-1.jpg',
        badge: 'Ofertas del día',
        title: 'Precios que\nno podés\ndejar pasar',
        sub: 'Descuentos exclusivos en miles de productos. Solo por tiempo limitado.',
        cta: 'Ver Ofertas',
        accent: 'from-gray-900/85 via-gray-900/40 to-transparent',
        tag: null,
    },
    {
        bg: '/assets/images/category/category-2.jpg',
        badge: 'Envío gratis',
        title: 'Comprá desde\ncasa con total\nconfianza',
        sub: 'Envíos a todo el país. Devolución sin preguntas en 30 días.',
        cta: 'Explorar Tienda',
        accent: 'from-primary-700/80 via-primary-700/35 to-transparent',
        tag: null,
    },
];

const INTERVAL = 5000;

function HeroCarousel() {
    const [current, setCurrent] = useState(0);
    const [animKey, setAnimKey] = useState(0);
    const [paused, setPaused] = useState(false);
    const timerRef = useRef(null);

    const goTo = useCallback((idx) => {
        setCurrent(idx);
        setAnimKey(k => k + 1);
    }, []);

    const next = useCallback(() => goTo((current + 1) % SLIDES.length), [current, goTo]);
    const prev = useCallback(() => goTo((current - 1 + SLIDES.length) % SLIDES.length), [current, goTo]);

    useEffect(() => {
        if (paused) return;
        timerRef.current = setTimeout(next, INTERVAL);
        return () => clearTimeout(timerRef.current);
    }, [current, paused, next]);

    const slide = SLIDES[current];

    return (
        <div
            className="relative overflow-hidden select-none"
            style={{ height: 'clamp(360px, 55vw, 560px)' }}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
        >
            {/* Background slides — crossfade */}
            {SLIDES.map((s, i) => (
                <div
                    key={i}
                    className="absolute inset-0 bg-cover bg-center transition-opacity duration-700"
                    style={{
                        backgroundImage: `url('${s.bg}')`,
                        opacity: i === current ? 1 : 0,
                        zIndex: i === current ? 1 : 0,
                    }}
                />
            ))}

            {/* Gradient overlay */}
            <div
                className={`absolute inset-0 bg-gradient-to-r ${slide.accent} z-10 transition-all duration-700`}
            />

            {/* Diagonal decorative accent stripe */}
            <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden">
                <div
                    className="absolute -left-8 top-0 bottom-0 w-2/3 opacity-10"
                    style={{
                        background: 'repeating-linear-gradient(110deg, white 0px, white 1px, transparent 1px, transparent 28px)',
                    }}
                />
            </div>

            {/* Content */}
            <div className="relative z-20 h-full flex items-center">
                <div className="container">
                    <div className="max-w-lg" key={animKey}>
                        {/* Badge */}
                        <span
                            className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1 rounded-full mb-4 border border-white/25"
                            style={{ animation: 'heroFadeUp 0.5s ease both 0.05s' }}
                        >
                            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
                            {slide.badge}
                        </span>

                        {/* Title */}
                        <h1
                            className="text-white font-bold leading-tight mb-4 drop-shadow-md"
                            style={{
                                fontSize: 'clamp(2rem, 4.5vw, 3.25rem)',
                                whiteSpace: 'pre-line',
                                animation: 'heroFadeUp 0.5s ease both 0.15s',
                            }}
                        >
                            {slide.title}
                        </h1>

                        {/* Subtitle */}
                        <p
                            className="text-white/85 text-base mb-8 leading-relaxed max-w-sm"
                            style={{ animation: 'heroFadeUp 0.5s ease both 0.25s' }}
                        >
                            {slide.sub}
                        </p>

                        {/* CTA */}
                        <div style={{ animation: 'heroFadeUp 0.5s ease both 0.35s' }}>
                            <Link
                                to="/shop"
                                className="inline-flex items-center gap-2 bg-white text-primary font-semibold text-sm px-7 py-3 rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 active:scale-95"
                            >
                                {slide.cta}
                                <i className="fa-solid fa-arrow-right text-xs"></i>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Arrow buttons */}
            <button
                onClick={prev}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 text-white flex items-center justify-center hover:bg-white/30 transition active:scale-90"
                aria-label="Anterior"
            >
                <i className="fa-solid fa-chevron-left text-sm"></i>
            </button>
            <button
                onClick={next}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 text-white flex items-center justify-center hover:bg-white/30 transition active:scale-90"
                aria-label="Siguiente"
            >
                <i className="fa-solid fa-chevron-right text-sm"></i>
            </button>

            {/* Dot indicators */}
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
                {SLIDES.map((_, i) => (
                    <button
                        key={i}
                        onClick={() => goTo(i)}
                        aria-label={`Slide ${i + 1}`}
                        className={`rounded-full transition-all duration-300 ${
                            i === current
                                ? 'w-6 h-2 bg-white'
                                : 'w-2 h-2 bg-white/45 hover:bg-white/70'
                        }`}
                    />
                ))}
            </div>

            {/* Progress bar */}
            {!paused && (
                <div className="absolute bottom-0 left-0 h-0.5 bg-white/30 z-30 w-full">
                    <div
                        key={`${current}-${animKey}`}
                        className="h-full bg-white origin-left"
                        style={{ animation: `heroProgress ${INTERVAL}ms linear forwards` }}
                    />
                </div>
            )}

            <style>{`
                @keyframes heroFadeUp {
                    from { opacity: 0; transform: translateY(18px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                @keyframes heroProgress {
                    from { width: 0%; }
                    to   { width: 100%; }
                }
            `}</style>
        </div>
    );
}

export default function Home() {
    const [tags, setTags] = useState([]);

    useEffect(() => {
        productService.getAllTags().then(d => setTags(d || [])).catch(() => {});
    }, []);

    const defaultImg = '/assets/images/category/category-1.jpg';

    return (
        <div className="bg-gray-50 dark:bg-gray-900">
            <HeroCarousel />

            {/* Features */}
            <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <div className="container py-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {[
                            { img: '/assets/images/icons/delivery-van.svg', title: 'Envíos a todo el país', sub: '' },
                            { img: '/assets/images/icons/money-back.svg', title: 'Reembolso', sub: '30 días de devolución de dinero' },
                            { img: '/assets/images/icons/service-hours.svg', title: 'Soporte 24/7', sub: 'Atención al cliente' },
                        ].map((f, i) => (
                            <div key={i} className="flex items-center gap-4 px-4 py-4 rounded border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
                                <img src={f.img} alt={f.title} className="w-10 h-10 object-contain flex-shrink-0 dark:invert dark:opacity-80" />
                                <div>
                                    <h4 className="font-semibold text-sm text-gray-800 dark:text-gray-100">{f.title}</h4>
                                    {f.sub && <p className="text-gray-500 dark:text-gray-400 text-xs mt-0.5">{f.sub}</p>}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <EditorialBannersSection />

            {/* Categories */}
            <div className="container py-10">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-6">Comprar por categoría</h2>
                {tags.length > 0 ? (
                    <div className="grid grid-cols-3 gap-3">
                        {tags.map((tag) => (
                            <div key={tag.id} className="relative rounded overflow-hidden group">
                                <img
                                    src={tag.imageURL || defaultImg}
                                    alt={tag.name}
                                    className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-300"
                                    onError={(e) => { e.target.onerror = null; e.target.src = defaultImg; }}
                                />
                                <Link
                                    to={`/shop?categories=${encodeURIComponent(tag.name)}`}
                                    className="absolute inset-0 bg-black/40 hover:bg-black/55 flex items-end p-3 text-sm text-white font-semibold transition capitalize">
                                    {tag.name}
                                </Link>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex justify-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                )}
            </div>

            <VideoReelsSection />
        </div>
    );
}
