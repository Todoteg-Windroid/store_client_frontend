import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useConfig } from '../context/ConfigContext';
import productService from '../services/productService';

export default function ProductCard({ product }) {
    const { accountId, isAuthenticated, favoriteIds, addFavoriteId, removeFavoriteId, getFavoriteIdFa } = useAuth();
    const { cart, addToCart, updateQty, removeItem } = useCart();
    const { formatPrice } = useConfig();
    const navigate = useNavigate();

    const isFav = favoriteIds.includes(product?.id);
    const [favorited, setFavorited] = useState(isFav);
    const [adding, setAdding] = useState(false);

    useEffect(() => setFavorited(favoriteIds.includes(product?.id)), [favoriteIds, product?.id]);

    const cartItem = cart.find(i => i.variantId === product?.defaultVariantId) || cart.find(i => i.id === product?.id);
    const cartQty = cartItem?.quantity || 0;

    const name  = product?.title || product?.name || 'Producto';
    const slug  = product?.slug;
    const price = product?.price;
    const image = product?.images?.[0] || product?.image || '/assets/images/products/product1.jpg';
    const stock = product?.stock ?? null;
    const outOfStock = stock !== null && stock <= 0;
    const lowStock = stock !== null && stock > 0 && stock <= 3;

    const handleAddToCart = () => {
        if (!product || outOfStock) return;
        if (product.hasVariants) {
            navigate(`/product/${slug}`);
            return;
        }
        if (stock !== null && cartQty >= stock) return;
        addToCart({ ...product, variantId: product.defaultVariantId }, 1);
    };

    const handleRemoveFromCart = () => {
        if (!cartItem) return;
        if (cartItem.quantity > 1) {
            updateQty(cartItem, -1);
        } else {
            removeItem(cartItem);
        }
    };

    const handleFavorite = async () => {
        if (!isAuthenticated || !accountId) {
            alert('Inicia sesión para agregar a favoritos');
            return;
        }
        if (adding) return;
        setAdding(true);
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
        } finally {
            setAdding(false);
        }
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg overflow-hidden group shadow-sm hover:shadow-md transition-shadow duration-200 border border-gray-100 dark:border-gray-700 flex flex-col h-full">
            {/* Image */}
            <div className="relative">
                <img
                    src={image}
                    alt={name}
                    className={`w-full h-56 object-cover ${product.type !== 'service' && outOfStock ? 'opacity-50 grayscale' : ''}`}
                    onError={(e) => { e.target.onerror = null; e.target.src = '/assets/images/products/product1.jpg'; }}
                />

                {/* Out of stock overlay */}
                {product.type !== 'service' && outOfStock && (
                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                        <span className="bg-danger text-white font-semibold text-xs px-3 py-1.5 rounded">
                            Agotado
                        </span>
                    </div>
                )}

                {/* Hover actions */}
                {(product.type === 'service' || !outOfStock) && (
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <Link
                            to={`/product/${slug}`}
                            className="w-10 h-10 rounded-full bg-white text-gray-700 flex items-center justify-center hover:bg-primary hover:text-white transition"
                            title="Ver producto">
                            <i className="fa-solid fa-magnifying-glass text-sm"></i>
                        </Link>
                        <button
                            onClick={handleFavorite}
                            className={`w-10 h-10 rounded-full flex items-center justify-center transition ${favorited ? 'bg-red-500 text-white' : 'bg-white text-gray-700 hover:bg-primary hover:text-white'}`}
                            title={favorited ? 'Quitar de favoritos' : 'Agregar a favoritos'}>
                            <i className={`${favorited ? 'fa-solid' : 'fa-regular'} fa-heart text-sm`}></i>
                        </button>
                        <button
                            onClick={handleAddToCart}
                            className={`w-10 h-10 rounded-full bg-white text-gray-700 flex items-center justify-center hover:bg-primary hover:text-white transition ${stock !== null && cartQty >= stock ? 'opacity-40 cursor-not-allowed' : ''}`}
                            title="Agregar al carrito"
                            disabled={stock !== null && cartQty >= stock}>
                            <i className="fa-solid fa-cart-shopping text-sm"></i>
                        </button>
                    </div>
                )}

                {/* Badges */}
                {favorited && (
                    <span className="absolute top-2 right-2 text-red-500 drop-shadow">
                        <i className="fa-solid fa-heart"></i>
                    </span>
                )}
                {cartQty > 0 && (
                    <span className="absolute top-2 left-2 bg-primary text-white text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1">
                        <i className="fa-solid fa-cart-shopping text-[9px]"></i> {cartQty}
                    </span>
                )}
                {product.type !== 'service' && lowStock && !outOfStock && (
                    <span className="absolute bottom-2 left-2 bg-warning text-white text-[10px] font-semibold px-2 py-0.5 rounded animate-pulse">
                        ¡Últimas {stock} unidades!
                    </span>
                )}
            </div>

            {/* Info */}
            <div className="p-3 flex flex-col flex-1">
                <Link to={`/product/${slug}`}>
                    <h4 className="text-sm font-medium text-gray-800 dark:text-gray-100 hover:text-primary transition line-clamp-2 leading-snug mb-2">{name}</h4>
                </Link>

                <div className="flex items-center justify-between mt-auto">
                    <p className="text-base font-bold text-gray-900 dark:text-gray-100">{formatPrice(price)}</p>

                    {product.type !== 'service' && outOfStock ? (
                        <span className="text-xs text-danger font-semibold bg-danger-light px-2 py-1 rounded">
                            Sin stock
                        </span>
                    ) : product.type === 'service' ? (
                        <button
                            onClick={handleAddToCart}
                            className="flex items-center gap-1 bg-primary text-white text-xs px-3 py-1.5 rounded hover:bg-primary-600 transition active:scale-95">
                            <i className="fa-solid fa-cart-shopping text-[10px]"></i>
                            <span>Contratar</span>
                        </button>
                    ) : product.hasVariants ? (
                        <Link
                            to={`/product/${slug}`}
                            className="flex items-center gap-1 bg-primary text-white text-xs px-3 py-1.5 rounded hover:bg-primary-600 transition active:scale-95">
                            <i className="fa-solid fa-list text-[10px]"></i>
                            <span>Ver opciones</span>
                        </Link>
                    ) : cartQty > 0 ? (
                        <div className="flex items-center border border-gray-200 rounded overflow-hidden">
                            <button
                                onClick={handleRemoveFromCart}
                                className="w-8 h-8 flex items-center justify-center bg-gray-50 text-gray-600 hover:bg-red-50 hover:text-danger transition text-sm font-bold">
                                {cartQty === 1 ? <i className="fa-solid fa-trash-can text-xs"></i> : '−'}
                            </button>
                            <span className="w-8 h-8 flex items-center justify-center bg-primary text-white text-sm font-bold">{cartQty}</span>
                            <button
                                onClick={handleAddToCart}
                                className={`w-8 h-8 flex items-center justify-center bg-gray-50 text-gray-600 transition text-sm font-bold ${stock !== null && cartQty >= stock ? 'opacity-40 cursor-not-allowed' : 'hover:bg-primary-50 hover:text-primary'}`}
                                disabled={stock !== null && cartQty >= stock}>
                                +
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={handleAddToCart}
                            className="flex items-center gap-1 bg-primary text-white text-xs px-3 py-1.5 rounded hover:bg-primary-600 transition active:scale-95">
                            <i className="fa-solid fa-cart-shopping text-[10px]"></i>
                            <span>Agregar</span>
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
