import { useParams, Link, useNavigate } from 'react-router-dom';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useChat } from '../context/ChatContext';
import { useConfig } from '../context/ConfigContext';
import productService from '../services/productService';
import Breadcrumb from '../components/Breadcrumb';
import ProductCard from '../components/ProductCard';
import Swal from 'sweetalert2';

export default function Product() {
    const { slug } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated, user, accountId, favoriteIds, addFavoriteId, removeFavoriteId, getFavoriteIdFa } = useAuth();
    const { addToCart, cart } = useCart();
    const { openProductChat } = useChat();
    const { formatPrice } = useConfig();

    const [product, setProduct] = useState(null);
    const [relatedProducts, setRelatedProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [qty, setQty] = useState(1);
    const [mainImage, setMainImage] = useState('');
    const [imageIndex, setImageIndex] = useState(0);
    const [favorited, setFavorited] = useState(false);
    const [zoomOpen, setZoomOpen] = useState(false);

    const [selectedOptions, setSelectedOptions] = useState({});
    const [specsExpanded, setSpecsExpanded] = useState(false);
    const [descExpanded, setDescExpanded] = useState(false);

    const variantTypes = useMemo(() => {
        if (!product?.variants) return {};
        const types = {};
        const typeMinId = {};
        product.variants.forEach(variant => {
            variant.options?.forEach(opt => {
                if (!types[opt.typeName]) {
                    types[opt.typeName] = new Map();
                    typeMinId[opt.typeName] = opt.id;
                } else {
                    typeMinId[opt.typeName] = Math.min(typeMinId[opt.typeName], opt.id);
                }
                if (!types[opt.typeName].has(opt.value)) {
                    types[opt.typeName].set(opt.value, opt);
                }
            });
        });
        const sortedTypeNames = Object.keys(types).sort((a, b) => typeMinId[a] - typeMinId[b]);
        const result = {};
        for (const key of sortedTypeNames) {
            result[key] = Array.from(types[key].values()).sort((a, b) => a.id - b.id);
        }
        return result;
    }, [product]);

    const variantTypeNames = useMemo(() => Object.keys(variantTypes), [variantTypes]);

    const currentVariant = useMemo(() => {
        if (!product?.variants || product.variants.length === 0) return null;
        if (variantTypeNames.length === 0) return product.variants[0];

        const selectedEntries = Object.entries(selectedOptions);
        if (selectedEntries.length === 0) return null;

        const exactMatch = product.variants.find(v => {
            if (!v.options) return false;
            return selectedEntries.every(([typeName, value]) =>
                v.options.some(opt => opt.typeName === typeName && opt.value === value)
            );
        });
        if (exactMatch) return exactMatch;

        if (selectedEntries.length < variantTypeNames.length) {
            return product.variants.find(v => {
                if (!v.options) return false;
                return selectedEntries.every(([typeName, value]) =>
                    v.options.some(opt => opt.typeName === typeName && opt.value === value)
                );
            }) || null;
        }

        return null;
    }, [product, selectedOptions, variantTypeNames]);

    const getAvailableOptions = useCallback((typeName) => {
        if (!product?.variants || !variantTypes[typeName]) return variantTypes[typeName] || [];
        const otherSelections = Object.entries(selectedOptions).filter(([key]) => key !== typeName);

        if (otherSelections.length === 0) return variantTypes[typeName];

        const availableValues = new Set();
        product.variants.forEach(v => {
            if (!v.options) return;
            const matchesOthers = otherSelections.every(([selType, selValue]) =>
                v.options.some(o => o.typeName === selType && o.value === selValue)
            );
            if (matchesOthers) {
                const opt = v.options.find(o => o.typeName === typeName);
                if (opt) availableValues.add(opt.value);
            }
        });

        return variantTypes[typeName].map(opt => ({
            ...opt,
            unavailable: !availableValues.has(opt.value)
        }));
    }, [product, selectedOptions, variantTypes]);

    const displayStock = currentVariant ? currentVariant.stock : product?.stock;
    const availableStock = displayStock;

    const cartItem = cart?.find(i => i.variantId === currentVariant?.id)
                  || cart?.find(i => i.id === product?.id && !i.variantId);
    const cartQty = cartItem?.quantity || 0;

    const images = product?.images?.length > 0 ? product.images : ['/assets/images/products/product1.jpg'];

    useEffect(() => {
        setLoading(true);
        productService.getProductBySlug(slug)
            .then(data => {
                setProduct(data);
                setSelectedOptions({});
                setMainImage(data.images?.[0] || '/assets/images/products/product1.jpg');
                setImageIndex(0);
                setQty(1);

                if (data?.tags?.length > 0) {
                    const tagNames = data.tags.map(t => typeof t === 'object' ? t.name : t);
                    productService.getAllProducts(0, 5, '', tagNames).then(res => {
                        if (res && res.content) {
                            setRelatedProducts(res.content.filter(p => p.id !== data.id).slice(0, 4));
                        }
                    }).catch(console.error);
                } else {
                    productService.getAllProducts(0, 5).then(res => {
                        if (res && res.content) {
                            setRelatedProducts(res.content.filter(p => p.id !== data.id).slice(0, 4));
                        }
                    }).catch(console.error);
                }
            })
            .catch(() => setProduct(null))
            .finally(() => setLoading(false));
    }, [slug]);

    const handleOptionSelect = (typeName, value) => {
        setSelectedOptions(prev => {
            const next = { ...prev, [typeName]: value };
            for (const otherType of Object.keys(next)) {
                if (otherType === typeName) continue;
                const isCompatible = product?.variants?.some(v =>
                    v.options?.some(o => o.typeName === typeName && o.value === value) &&
                    v.options?.some(o => o.typeName === otherType && o.value === next[otherType])
                );
                if (!isCompatible) delete next[otherType];
            }
            return next;
        });
    };

    useEffect(() => {
        if (currentVariant?.imageUrl) {
            setMainImage(currentVariant.imageUrl);
            const idx = images.indexOf(currentVariant.imageUrl);
            if (idx >= 0) setImageIndex(idx);
        }
    }, [currentVariant, images]);

    useEffect(() => {
        if (product?.id) setFavorited(favoriteIds.includes(product.id));
    }, [favoriteIds, product?.id]);

    const handleAddToCart = () => {
        if (!product) return;

        if (!currentVariant && product.variants?.length > 0) {
            const missingTypes = variantTypeNames.filter(t => !selectedOptions[t]);
            Swal.fire({
                toast: true, position: 'top-end', icon: 'warning',
                title: missingTypes.length > 0
                    ? `Selecciona: ${missingTypes.join(', ')}`
                    : 'Selecciona una variante antes de agregar',
                showConfirmButton: false, timer: 2500,
            });
            return;
        }

        if (availableStock != null && (qty + cartQty) > availableStock) {
            Swal.fire({
                toast: true, position: 'top-end', icon: 'error',
                title: 'Stock insuficiente',
                text: cartQty > 0 ? `Ya tienes ${cartQty} en el carrito y el stock máximo es ${availableStock}` : 'Supera el stock disponible',
                showConfirmButton: false, timer: 3000,
            });
            return;
        }

        const productToAdd = {
            ...product,
            variantId: currentVariant?.id,
            variantDetails: currentVariant ? currentVariant.options.map(o => o.value).join(', ') : '',
        };
        addToCart(productToAdd, qty, null, null);

        Swal.fire({
            toast: true, position: 'top-end', icon: 'success',
            title: 'Producto agregado al carrito',
            showConfirmButton: false, timer: 2000, timerProgressBar: true,
        });
    };

    const handleAddToWishlist = async () => {
        if (!isAuthenticated || !accountId) {
            navigate('/login');
            return;
        }
        try {
            if (favorited) {
                const idFa = getFavoriteIdFa(product.id);
                if (idFa) {
                    await productService.removeFavorite(idFa);
                    removeFavoriteId(product.id);
                    setFavorited(false);
                }
            } else {
                const data = await productService.addFavorite(accountId, product.id);
                setFavorited(true);
                addFavoriteId(product.id, data?.idFa);
            }
        } catch (e) {
            console.error('Error toggling favorite', e);
        }
    };

    const goToImage = useCallback((idx) => {
        const clamped = ((idx % images.length) + images.length) % images.length;
        setImageIndex(clamped);
        setMainImage(images[clamped]);
    }, [images]);

    const prevImage = () => goToImage(imageIndex - 1);
    const nextImage = () => goToImage(imageIndex + 1);

    if (loading) return (
        <div className="bg-gray-50 dark:bg-gray-900 flex justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
        </div>
    );

    if (!product) return (
        <div className="bg-gray-50 dark:bg-gray-900 py-20 text-center">
            <h2 className="text-xl text-gray-600 dark:text-gray-300">Producto no encontrado</h2>
            <Link to="/shop" className="mt-4 inline-block text-primary hover:underline text-sm">Volver a la tienda</Link>
        </div>
    );

    return (
        <div className="bg-gray-50 dark:bg-gray-900 min-h-screen">
            <Breadcrumb items={[
                { label: 'Inicio', path: '/', icon: 'fa-solid fa-house text-primary' },
                { label: 'Productos', path: '/shop' },
                { label: product.title || product.name },
            ]} />

            <div className="container grid grid-cols-1 md:grid-cols-2 gap-8 py-8 items-start">
                {/* Image Viewer */}
                <div className="space-y-3">
                    <div className="relative bg-white dark:bg-gray-800 rounded-lg overflow-hidden border border-gray-100 dark:border-gray-700 group">
                        <img
                            src={mainImage}
                            alt={product.title || product.name}
                            className="w-full h-[400px] object-contain p-4"
                            onError={(e) => { e.target.onerror = null; e.target.src = '/assets/images/products/product1.jpg'; }}
                        />

                        {images.length > 1 && (
                            <>
                                <button onClick={prevImage}
                                    className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white dark:bg-gray-700 shadow border border-gray-100 dark:border-gray-600 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:text-primary transition opacity-0 group-hover:opacity-100">
                                    <i className="fa-solid fa-chevron-left text-xs"></i>
                                </button>
                                <button onClick={nextImage}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white dark:bg-gray-700 shadow border border-gray-100 dark:border-gray-600 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:text-primary transition opacity-0 group-hover:opacity-100">
                                    <i className="fa-solid fa-chevron-right text-xs"></i>
                                </button>
                            </>
                        )}

                        <button onClick={() => setZoomOpen(true)}
                            className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white dark:bg-gray-700 shadow border border-gray-100 dark:border-gray-600 flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-primary transition opacity-0 group-hover:opacity-100"
                            title="Ver imagen completa">
                            <i className="fa-solid fa-expand text-xs"></i>
                        </button>

                        {images.length > 1 && (
                            <span className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/50 text-white text-xs px-2.5 py-0.5 rounded-full">
                                {imageIndex + 1} / {images.length}
                            </span>
                        )}
                    </div>

                    {images.length > 1 && (
                        <div className="flex gap-2 overflow-x-auto pb-1">
                            {images.map((img, i) => (
                                <button key={i} onClick={() => goToImage(i)}
                                    className={`flex-shrink-0 w-16 h-16 rounded overflow-hidden border-2 transition-all ${
                                        imageIndex === i ? 'border-primary' : 'border-transparent opacity-50 hover:opacity-80'
                                    }`}>
                                    <img src={img} alt={`img-${i}`} className="w-full h-full object-cover" />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Zoom Modal */}
                {zoomOpen && (
                    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center"
                        onClick={() => setZoomOpen(false)}>
                        <button className="absolute top-4 right-4 text-white text-2xl hover:text-gray-300 transition z-10"
                            onClick={() => setZoomOpen(false)}>
                            <i className="fa-solid fa-xmark"></i>
                        </button>
                        {images.length > 1 && (
                            <>
                                <button onClick={(e) => { e.stopPropagation(); prevImage(); }}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center text-white transition z-10">
                                    <i className="fa-solid fa-chevron-left text-xl"></i>
                                </button>
                                <button onClick={(e) => { e.stopPropagation(); nextImage(); }}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center text-white transition z-10">
                                    <i className="fa-solid fa-chevron-right text-xl"></i>
                                </button>
                            </>
                        )}
                        <img src={mainImage} alt="Zoom"
                            className="max-w-[90vw] max-h-[90vh] object-contain rounded-lg"
                            onClick={(e) => e.stopPropagation()} />
                    </div>
                )}

                {/* Product Details */}
                <div className="sticky top-4">
                    <div className="max-w-lg">
                        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">{product.title || product.name}</h2>

                        {/* Availability */}
                        {product?.type !== 'service' && (
                        <div className="mb-3">
                            {displayStock != null && displayStock <= 0 ? (
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-danger bg-danger-light px-2.5 py-1 rounded">
                                    <i className="fa-solid fa-circle-xmark"></i> Agotado
                                </span>
                            ) : displayStock != null && displayStock <= 3 ? (
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-warning bg-warning-light px-2.5 py-1 rounded">
                                    <i className="fa-solid fa-triangle-exclamation"></i> ¡Últimas {displayStock} unidades!
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-success bg-success-light px-2.5 py-1 rounded">
                                    <i className="fa-solid fa-circle-check"></i> En Stock{displayStock != null ? ` (${displayStock} disponibles)` : ''}
                                </span>
                            )}
                        </div>
                        )}

                        {/* Price */}
                        <div className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                            {formatPrice(product.price)}
                        </div>

                        {/* Ficha Técnica */}
                        {product.attributes && Object.keys(product.attributes).length > 0 && (
                            <div className="mb-5">
                                <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Especificaciones</h3>
                                <div className="rounded border border-gray-200 dark:border-gray-700 overflow-hidden text-sm">
                                    <table className="w-full text-left border-collapse">
                                        <tbody>
                                            {Object.entries(product.attributes).slice(0, 4).map(([key, value], idx) => (
                                                <tr key={key} className={`border-b border-gray-100 dark:border-gray-700 last:border-0 ${idx % 2 === 0 ? 'bg-gray-50 dark:bg-gray-700' : 'bg-white dark:bg-gray-800'}`}>
                                                    <th className="py-2 px-3 font-medium text-gray-700 dark:text-gray-300 border-r border-gray-100 dark:border-gray-700 w-2/5 align-top text-xs">{key}</th>
                                                    <td className="py-2 px-3 text-gray-600 dark:text-gray-400 break-words text-xs">{value}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                {Object.keys(product.attributes).length > 4 && (
                                    <button
                                        onClick={() => {
                                            setSpecsExpanded(true);
                                            setTimeout(() => {
                                                document.getElementById('specs-full')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                            }, 50);
                                        }}
                                        className="mt-2 text-xs text-primary hover:underline flex items-center gap-1">
                                        <i className="fa-solid fa-table-list"></i>
                                        Ver todas las especificaciones ({Object.keys(product.attributes).length})
                                    </button>
                                )}
                            </div>
                        )}

                        {/* Dynamic Variants */}
                        {Object.keys(variantTypes).length > 0 && Object.entries(variantTypes).map(([typeName]) => {
                            const filteredOptions = getAvailableOptions(typeName);
                            const isColor = filteredOptions.some(o => o.metaValue && o.metaValue.startsWith('#'));

                            return (
                                <div key={typeName} className="mb-4">
                                    <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                        {typeName}:{' '}
                                        {selectedOptions[typeName]
                                            ? <span className="text-gray-800 dark:text-gray-100 normal-case font-bold">{selectedOptions[typeName]}</span>
                                            : <span className="text-gray-400 italic normal-case font-normal">Selecciona una opción</span>
                                        }
                                    </h3>
                                    <div className="flex gap-2 flex-wrap">
                                        {filteredOptions.map((opt) => {
                                            const isSelected = selectedOptions[typeName] === opt.value;
                                            const isUnavailable = opt.unavailable;

                                            if (isColor) {
                                                return (
                                                    <button
                                                        key={opt.id}
                                                        onClick={() => handleOptionSelect(typeName, opt.value)}
                                                        title={isUnavailable ? `${opt.value} — cambiará otras selecciones` : opt.value}
                                                        className={`relative w-8 h-8 rounded-full border-2 transition-all cursor-pointer flex-shrink-0
                                                            ${isSelected
                                                                ? 'border-primary ring-2 ring-primary ring-offset-2'
                                                                : isUnavailable
                                                                    ? 'border-gray-300 opacity-40 hover:opacity-70'
                                                                    : 'border-gray-200 hover:border-primary'
                                                            }`}
                                                        style={{ backgroundColor: opt.metaValue || '#ccc' }}>
                                                        {isUnavailable && (
                                                            <span className="absolute inset-0 flex items-center justify-center pointer-events-none rounded-full overflow-hidden">
                                                                <span className="block w-[141%] h-[1.5px] bg-gray-500/70 rotate-45 origin-center" />
                                                            </span>
                                                        )}
                                                    </button>
                                                );
                                            } else {
                                                                return (
                                                                    <button
                                                                        key={opt.id}
                                                                        onClick={() => handleOptionSelect(typeName, opt.value)}
                                                                        title={isUnavailable ? `${opt.value} — cambiará otras selecciones` : opt.value}
                                                                        className={`px-3 py-1.5 rounded text-xs border-2 transition-all cursor-pointer
                                                                            ${isSelected
                                                                                ? 'border-primary bg-primary text-white'
                                                                                : isUnavailable
                                                                                    ? 'border-dashed border-gray-200 dark:border-gray-600 text-gray-400 line-through opacity-60 hover:opacity-90'
                                                                                    : 'border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-primary hover:text-primary'
                                                                            }`}>
                                                                        {opt.value}
                                                                    </button>
                                                                );
                                            }
                                        })}
                                    </div>
                                </div>
                            );
                        })}

                        {/* Actions */}
                        <div className="mt-6 flex flex-col gap-2">
                            {product?.type !== 'service' && displayStock != null && displayStock <= 0 ? (
                                <span className="flex items-center justify-center gap-2 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 font-semibold px-6 py-3 rounded text-sm">
                                    <i className="fa-solid fa-ban"></i> Producto agotado
                                </span>
                            ) : (
                                <>
                                    <div className="flex flex-col sm:flex-row gap-2 items-stretch">
                                        {/* Qty selector */}
                                        {product?.type !== 'service' && (
                                        <div className="flex border border-gray-200 dark:border-gray-600 rounded overflow-hidden h-11 shrink-0">
                                            <button onClick={() => setQty(q => Math.max(1, q - 1))}
                                                className="h-full w-10 text-lg flex items-center justify-center cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition dark:text-gray-200">−</button>
                                            <div className="h-full w-10 flex items-center justify-center text-sm font-semibold border-x border-gray-200 dark:border-gray-600 dark:text-gray-100">{qty}</div>
                                            <button onClick={() => setQty(q => availableStock != null ? Math.min(availableStock, q + 1) : q + 1)}
                                                className={`h-full w-10 text-lg flex items-center justify-center cursor-pointer transition dark:text-gray-200 ${availableStock != null && qty >= availableStock ? 'opacity-40 cursor-not-allowed' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                                                disabled={availableStock != null && qty >= availableStock}>+</button>
                                        </div>
                                        )}

                                        <div className="flex gap-2 flex-1 h-11">
                                            <button onClick={handleAddToCart}
                                                disabled={availableStock != null && (qty + cartQty) > availableStock}
                                                className={`flex-1 border border-primary text-primary text-sm font-medium rounded hover:bg-primary-50 dark:hover:bg-primary/20 transition flex items-center justify-center gap-2 ${availableStock != null && (qty + cartQty) > availableStock ? 'opacity-50 cursor-not-allowed' : ''}`}>
                                                <i className="fa-solid fa-cart-plus"></i>
                                                <span className="hidden xl:inline">{product?.type === 'service' ? 'Contratar' : 'Al carrito'}</span>
                                                <span className="xl:hidden">{product?.type === 'service' ? 'Contratar' : 'Agregar'}</span>
                                            </button>

                                            <button onClick={() => { handleAddToCart(); navigate('/checkout'); }}
                                                disabled={availableStock != null && (qty + cartQty) > availableStock}
                                                className={`flex-1 bg-primary text-white text-sm font-medium rounded hover:bg-primary-600 transition flex items-center justify-center gap-2 ${availableStock != null && (qty + cartQty) > availableStock ? 'opacity-50 cursor-not-allowed' : ''}`}>
                                                <i className="fa-solid fa-bag-shopping"></i> Comprar
                                            </button>

                                            <button onClick={handleAddToWishlist}
                                                className={`w-11 h-11 shrink-0 rounded flex items-center justify-center border transition ${favorited ? 'bg-red-500 text-white border-red-500' : 'bg-white dark:bg-gray-800 text-gray-400 border-gray-200 dark:border-gray-600 hover:text-red-500 hover:border-red-300'}`}>
                                                <i className="fa-solid fa-heart text-sm"></i>
                                            </button>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => {
                                            if (!isAuthenticated) { navigate('/login'); return; }
                                            const variantDetails = currentVariant
                                                ? currentVariant.options.map(o => o.value).join(', ')
                                                : '';
                                            openProductChat({
                                                title: product.title || product.name,
                                                image: mainImage,
                                                price: currentVariant?.price || product.price,
                                                slug: product.slug,
                                                variantDetails
                                            });
                                        }}
                                        className="w-full h-11 border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 text-sm font-medium rounded hover:border-primary hover:text-primary transition flex items-center justify-center gap-2">
                                        <i className="fa-solid fa-headset"></i> Consultar al vendedor
                                    </button>
                                </>
                            )}
                        </div>

                        {/* Tags */}
                        {product.tags?.length > 0 && (
                            <div className="mt-6">
                                <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Categorías:</h3>
                                <div className="flex gap-2 flex-wrap">
                                    {product.tags.map((tag, i) => (
                                        <span key={i} className="px-2.5 py-1 bg-primary-50 dark:bg-primary/20 text-primary rounded text-xs capitalize border border-primary-100 dark:border-primary/30">
                                            {tag.name || tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Specs full — inline colapsable */}
            {product.attributes && Object.keys(product.attributes).length > 4 && (
                <div className="container pb-6" id="specs-full">
                    <div
                        className={`overflow-hidden transition-all duration-300 ease-in-out ${
                            specsExpanded ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'
                        }`}
                    >
                        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700 p-6">
                            <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100 dark:border-gray-700">
                                <h3 className="text-base font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                                    <i className="fa-solid fa-table-list text-primary"></i> Especificaciones completas
                                </h3>
                                <button
                                    onClick={() => setSpecsExpanded(false)}
                                    className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 flex items-center gap-1">
                                    <i className="fa-solid fa-chevron-up"></i> Cerrar
                                </button>
                            </div>
                            <div className="rounded border border-gray-200 dark:border-gray-700 overflow-hidden">
                                <table className="w-full text-left border-collapse text-sm">
                                    <thead>
                                        <tr className="bg-primary-50 dark:bg-primary/20">
                                            <th className="py-2 px-4 font-semibold text-primary text-xs uppercase tracking-wider border-r border-gray-200 dark:border-gray-700 w-2/5">Característica</th>
                                            <th className="py-2 px-4 font-semibold text-primary text-xs uppercase tracking-wider">Valor</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {Object.entries(product.attributes).map(([key, value], idx) => (
                                            <tr key={key} className={`border-b border-gray-100 dark:border-gray-700 last:border-0 ${idx % 2 === 0 ? 'bg-gray-50 dark:bg-gray-700' : 'bg-white dark:bg-gray-800'}`}>
                                                <th className="py-2.5 px-4 font-medium text-gray-700 dark:text-gray-300 border-r border-gray-100 dark:border-gray-700 align-top text-xs">{key}</th>
                                                <td className="py-2.5 px-4 text-gray-600 dark:text-gray-400 break-words text-xs">{value}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Description */}
            <div className="container pb-12">
                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700 p-6 mb-10">
                    <h3 className="text-base font-bold text-gray-800 dark:text-gray-100 mb-4 pb-3 border-b border-gray-100 dark:border-gray-700 flex items-center gap-2">
                        <i className="fa-solid fa-circle-info text-primary"></i> Descripción del Producto
                    </h3>
                    <div className="relative">
                        <div
                            className={`text-gray-700 dark:text-gray-300 leading-relaxed quill-content max-w-none transition-all duration-300 overflow-x-hidden [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent dark:[&::-webkit-scrollbar-track]:bg-white/5 [&::-webkit-scrollbar-thumb]:bg-primary/40 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:hover:bg-primary/70 ${
                                descExpanded ? 'max-h-[600px] overflow-y-auto' : 'max-h-48 overflow-hidden'
                            }`}
                            dangerouslySetInnerHTML={{ __html: (product.description || '').replace(/&nbsp;/g, ' ') }}
                        />
                        {!descExpanded && (
                            <div className="absolute bottom-0 inset-x-0 h-16 bg-gradient-to-t from-white dark:from-gray-800 to-transparent pointer-events-none" />
                        )}
                    </div>
                    <button
                        onClick={() => setDescExpanded(v => !v)}
                        className="mt-3 text-sm text-primary hover:underline flex items-center gap-1.5 font-medium">
                        <i className={`fa-solid ${descExpanded ? 'fa-chevron-up' : 'fa-chevron-down'} text-xs`}></i>
                        {descExpanded ? 'Mostrar menos' : 'Leer descripción completa'}
                    </button>
                </div>

                {/* Related Products */}
                {relatedProducts && relatedProducts.length > 0 && (
                    <div>
                        <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-5 pl-3 border-l-4 border-primary">
                            También te podría interesar
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {relatedProducts.map(relProduct => (
                                <ProductCard key={relProduct.id} product={relProduct} />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
