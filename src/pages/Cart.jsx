import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useConfig } from '../context/ConfigContext';
import Breadcrumb from '../components/Breadcrumb';

export default function Cart() {
    const navigate = useNavigate();
    const { cart, cartPage, cartTotalPages, cartTotalItems, cartGrandTotal, goToCartPage, updateQty, removeItem, clearCart } = useCart();
    const { formatPrice } = useConfig();

    const isPaged = cartTotalPages > 1;

    return (
        <div className="bg-gray-50 dark:bg-gray-900 min-h-screen">
            <Breadcrumb items={[
                { label: 'Inicio', path: '/', icon: 'fa-solid fa-house text-primary' },
                { label: 'Carrito' },
            ]} />
            <div className="container py-8">
                <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-6">
                    <i className="fa-solid fa-cart-shopping mr-2"></i>Mi Carrito
                </h2>
                {cartTotalItems === 0 && cart.length === 0 ? (
                    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700 p-12 text-center">
                        <i className="fa-solid fa-cart-shopping text-5xl text-gray-200 dark:text-gray-600 mb-4 block"></i>
                        <h3 className="text-lg text-gray-500 dark:text-gray-400">Tu carrito está vacío</h3>
                        <Link to="/shop" className="mt-6 inline-block px-6 py-2.5 bg-primary text-white text-sm rounded hover:bg-primary-600 transition">
                            Explorar Productos
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Lista de ítems */}
                        <div className="md:col-span-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700 overflow-hidden">
                            {cart.map((item, index) => (
                                <div key={item.cartItemId || item.id || index} className="flex items-center gap-4 p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                                    <img
                                        src={item.image || '/assets/images/products/product1.jpg'}
                                        alt={item.name}
                                        className="w-16 h-16 rounded object-cover flex-shrink-0"
                                        onError={(e) => { e.target.onerror = null; e.target.src = '/assets/images/products/product1.jpg'; }}
                                    />
                                    <div className="flex-1 min-w-0">
                                        <Link to={`/product/${item.slug}`} className="text-sm font-medium text-gray-800 dark:text-gray-100 hover:text-primary truncate block">{item.name}</Link>
                                        {item.variantDetails && <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{item.variantDetails}</p>}
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{formatPrice(item.price)}</p>
                                    </div>
                                    <div className="flex items-center border border-gray-200 dark:border-gray-600 rounded overflow-hidden">
                                        <button onClick={() => updateQty(item, -1)} className="w-8 h-8 flex items-center justify-center text-gray-500 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition text-sm">−</button>
                                        <span className="w-8 h-8 flex items-center justify-center text-sm border-x border-gray-200 dark:border-gray-600 dark:text-gray-100">{item.quantity}</span>
                                        <button
                                            onClick={() => updateQty(item, 1)}
                                            disabled={item.stock != null && item.quantity >= item.stock}
                                            title={item.stock != null && item.quantity >= item.stock ? `Stock máximo: ${item.stock}` : undefined}
                                            className="w-8 h-8 flex items-center justify-center text-gray-500 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition text-sm disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent dark:disabled:hover:bg-transparent">+</button>
                                    </div>
                                    <span className="font-semibold text-gray-800 dark:text-gray-100 text-sm min-w-[90px] text-right">{formatPrice(item.price * item.quantity)}</span>
                                    <button onClick={() => removeItem(item)} className="text-gray-300 dark:text-gray-600 hover:text-danger transition p-1">
                                        <i className="fa-solid fa-trash text-sm"></i>
                                    </button>
                                </div>
                            ))}

                            {/* Paginación del carrito */}
                            {isPaged && (
                                <div className="flex justify-center items-center gap-2 p-4 border-t border-gray-100 dark:border-gray-700">
                                    <button
                                        onClick={() => goToCartPage(cartPage - 1)}
                                        disabled={cartPage === 0}
                                        className="px-3 py-1.5 text-sm bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-200 rounded hover:border-primary hover:text-primary transition disabled:opacity-40">
                                        <i className="fa-solid fa-chevron-left mr-1"></i> Anterior
                                    </button>
                                    <span className="px-3 py-1.5 text-sm text-gray-500 dark:text-gray-400">
                                        {cartPage + 1} / {cartTotalPages}
                                    </span>
                                    <button
                                        onClick={() => goToCartPage(cartPage + 1)}
                                        disabled={cartPage >= cartTotalPages - 1}
                                        className="px-3 py-1.5 text-sm bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-200 rounded hover:border-primary hover:text-primary transition disabled:opacity-40">
                                        Siguiente <i className="fa-solid fa-chevron-right ml-1"></i>
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Resumen */}
                        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700 p-5 h-fit">
                            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-4">Resumen del Pedido</h3>
                            <div className="space-y-2 border-b border-gray-100 dark:border-gray-700 pb-4 text-sm">
                                <div className="flex justify-between text-gray-600 dark:text-gray-300">
                                    <span>Subtotal ({cartTotalItems} ítems)</span>
                                    <span>{formatPrice(cartGrandTotal)}</span>
                                </div>
                                <div className="flex justify-between text-gray-600 dark:text-gray-300">
                                    <span>Envío</span>
                                    <span className="text-success font-medium">Gratis</span>
                                </div>
                            </div>
                            <div className="flex justify-between mt-4 font-bold text-gray-800 dark:text-gray-100">
                                <span>Total</span>
                                <span>{formatPrice(cartGrandTotal)}</span>
                            </div>
                            <button
                                onClick={() => navigate('/checkout')}
                                className="w-full mt-5 py-2.5 bg-primary text-white rounded text-sm font-semibold hover:bg-primary-600 transition">
                                Proceder al Pago
                            </button>
                            <button
                                onClick={clearCart}
                                className="w-full mt-2 py-2 text-danger hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition text-xs">
                                Vaciar Carrito
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
