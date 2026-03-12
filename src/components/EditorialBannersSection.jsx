import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import bannerService from '../services/bannerService';

// Layout slots: banners ordered by position fill these slots in order
// Slot 0 → LEFT tall   (spans 2 rows)
// Slot 1 → CENTER TOP  wide horizontal
// Slot 2 → CENTER BOT-LEFT  small
// Slot 3 → CENTER BOT-RIGHT small
// Slot 4 → RIGHT tall  (spans 2 rows)
const SLOT_STYLES = [
    // 0 — LEFT tall
    { area: 'left',       aspectMobile: 'aspect-[4/3]', textSize: 'text-2xl', padding: 'p-6' },
    // 1 — CENTER top wide
    { area: 'ctop',       aspectMobile: 'aspect-[16/9]', textSize: 'text-xl', padding: 'p-5' },
    // 2 — CENTER bottom-left small
    { area: 'cbl',        aspectMobile: 'aspect-[4/3]', textSize: 'text-base', padding: 'p-4' },
    // 3 — CENTER bottom-right small
    { area: 'cbr',        aspectMobile: 'aspect-[4/3]', textSize: 'text-base', padding: 'p-4' },
    // 4 — RIGHT tall
    { area: 'right',      aspectMobile: 'aspect-[4/3]', textSize: 'text-2xl', padding: 'p-6' },
];

function BannerCard({ banner, slot }) {
    const Tag = banner.linkUrl ? 'a' : 'div';
    const linkProps = banner.linkUrl
        ? { href: banner.linkUrl }
        : {};

    const { area, aspectMobile, textSize, padding } = slot;

    return (
        <Tag
            {...linkProps}
            style={{ gridArea: area }}
            className={`group relative overflow-hidden rounded-2xl bg-gray-200 dark:bg-gray-800 shadow-md hover:shadow-2xl transition-shadow duration-300 block ${aspectMobile} lg:aspect-auto`}
        >
            {/* Background image */}
            <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
                style={{ backgroundImage: `url('${banner.imageUrl}')` }}
            />

            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />

            {/* Product badge */}
            {banner.productTitle && (
                <div className="absolute top-3 left-3 z-10">
                    <span className="inline-flex items-center gap-1.5 bg-white/95 dark:bg-gray-900/90 text-gray-800 dark:text-gray-100 text-xs font-semibold px-2.5 py-1 rounded-full shadow backdrop-blur-sm">
                        <i className="fa-solid fa-tag text-[9px] text-blue-500"></i>
                        {banner.productTitle}
                    </span>
                </div>
            )}

            {/* Text overlay */}
            <div className={`absolute bottom-0 left-0 right-0 z-10 ${padding}`}>
                {banner.subtitle && (
                    <p className="text-white/70 text-xs font-medium uppercase tracking-wider mb-1 line-clamp-1">
                        {banner.subtitle}
                    </p>
                )}
                <h3 className={`text-white font-bold ${textSize} leading-tight drop-shadow line-clamp-3`}>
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

export default function EditorialBannersSection() {
    const [banners, setBanners] = useState([]);

    useEffect(() => {
        bannerService.getAllBanners()
            .then(data => setBanners(data || []))
            .catch(() => {});
    }, []);

    if (banners.length === 0) return null;

    // Take up to 5 banners for the layout slots
    const slots = banners.slice(0, 5);

    return (
        <section className="py-16 bg-white dark:bg-gray-900">
            <div className="container mx-auto px-4 lg:px-6">

                {/* Header */}
                <div className="mb-8 flex items-end justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Selección editorial</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Piezas destacadas, curadas para vos</p>
                    </div>
                    <Link
                        to="/banners"
                        className="hidden md:flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-600 transition shrink-0"
                    >
                        Ver todos
                        <ChevronRight size={16} />
                    </Link>
                </div>
                {/* Mobile: simple stack */}
                <div className="flex flex-col gap-3 lg:hidden">
                    {slots.map((banner, i) => {
                        const Tag = banner.linkUrl ? 'a' : 'div';
                        const linkProps = banner.linkUrl ? { href: banner.linkUrl } : {};
                        return (
                            <Tag
                                key={banner.id}
                                {...linkProps}
                                className={`group relative overflow-hidden rounded-2xl bg-gray-200 dark:bg-gray-800 shadow-md block ${SLOT_STYLES[i]?.aspectMobile ?? 'aspect-[4/3]'}`}
                            >
                                <div
                                    className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                                    style={{ backgroundImage: `url('${banner.imageUrl}')` }}
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                                <div className="absolute bottom-0 left-0 right-0 z-10 p-4">
                                    {banner.subtitle && (
                                        <p className="text-white/70 text-xs uppercase tracking-wider mb-1">{banner.subtitle}</p>
                                    )}
                                    <h3 className="text-white font-bold text-lg leading-tight line-clamp-2">{banner.title}</h3>
                                </div>
                            </Tag>
                        );
                    })}
                </div>

                {/* Desktop: Walmart-style editorial grid */}
                <div
                    className="hidden lg:grid gap-3"
                    style={{
                        gridTemplateColumns: '1fr 1.2fr 1fr',
                        gridTemplateRows: '260px 200px',
                        gridTemplateAreas: `
                            "left ctop  right"
                            "left cbrow right"
                        `,
                    }}
                >
                    {/* Inner center-bottom needs its own sub-grid */}
                    {slots.map((banner, i) => {
                        if (i === 2 || i === 3) return null; // handled separately
                        return (
                            <BannerCard
                                key={banner.id}
                                banner={banner}
                                slot={SLOT_STYLES[i]}
                            />
                        );
                    })}

                    {/* Center bottom row: 2 small side by side */}
                    {slots.length >= 3 && (
                        <div
                            className="grid grid-cols-2 gap-3"
                            style={{ gridArea: 'cbrow' }}
                        >
                            {slots.slice(2, 4).map((banner, i) => {
                                const Tag = banner.linkUrl ? 'a' : 'div';
                                const linkProps = banner.linkUrl ? { href: banner.linkUrl } : {};
                                return (
                                    <Tag
                                        key={banner.id}
                                        {...linkProps}
                                        className="group relative overflow-hidden rounded-2xl bg-gray-200 dark:bg-gray-800 shadow-md hover:shadow-xl transition-shadow duration-300 block h-full"
                                    >
                                        <div
                                            className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                                            style={{ backgroundImage: `url('${banner.imageUrl}')` }}
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />
                                        {banner.productTitle && (
                                            <div className="absolute top-2 left-2 z-10">
                                                <span className="inline-flex items-center gap-1 bg-white/95 dark:bg-gray-900/90 text-gray-800 dark:text-gray-100 text-[10px] font-semibold px-2 py-0.5 rounded-full shadow">
                                                    <i className="fa-solid fa-tag text-[8px] text-blue-500"></i>
                                                    {banner.productTitle}
                                                </span>
                                            </div>
                                        )}
                                        <div className="absolute bottom-0 left-0 right-0 z-10 p-3">
                                            {banner.subtitle && (
                                                <p className="text-white/70 text-[10px] uppercase tracking-wider mb-0.5 line-clamp-1">{banner.subtitle}</p>
                                            )}
                                            <h3 className="text-white font-bold text-sm leading-tight line-clamp-2">{banner.title}</h3>
                                            {banner.linkUrl && (
                                                <span className="inline-flex items-center gap-1 mt-2 text-[10px] font-bold text-white border border-white/50 hover:bg-white hover:text-gray-900 px-2 py-1 rounded-full transition-all duration-200">
                                                    Ver más <i className="fa-solid fa-arrow-right text-[8px]"></i>
                                                </span>
                                            )}
                                        </div>
                                    </Tag>
                                );
                            })}
                        </div>
                    )}
                </div>

            </div>
        </section>
    );
}
