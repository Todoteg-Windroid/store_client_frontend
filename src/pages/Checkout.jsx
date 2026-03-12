import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import productService from '../services/productService';
import cartService from '../services/cartService';
import Breadcrumb from '../components/Breadcrumb';

export default function Checkout() {
    const navigate = useNavigate();
    const { isAuthenticated, user, accountId } = useAuth();
    const { cart, cartTotalItems, cartGrandTotal, clearCart } = useCart();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!isAuthenticated) { navigate('/login'); return; }
        if (cartTotalItems === 0 && cart.length === 0) { navigate('/cart'); return; }
    }, [isAuthenticated, cartTotalItems, cart.length, navigate]);

    const handlePlaceOrder = async () => {
        if (!accountId) { setError('No se pudo obtener la cuenta. Inicia sesión de nuevo.'); return; }
        setLoading(true); setError('');
        try {
            // Traer TODOS los ítems del carrito (no solo la página actual)
            const allItems = isAuthenticated
                ? await cartService.getAllCartItems()
                : cart;

            const shopping = allItems.map(item => ({
                product: item.variantId,
                quantity: item.quantity,
                price: item.price,
            }));
            await productService.createOrder({
                account: accountId,
                shopping,
                amount: cartGrandTotal,
                status: 'PENDING',
            });
            await clearCart();
            navigate('/orders');
        } catch (err) {
            console.error('Error creating order', err);
            const msg = err?.response?.data?.message || err?.message || '';
            if (msg.includes('Stock insuficiente')) {
                setError(msg);
            } else {
                setError('Error al procesar el pedido. Intenta de nuevo.');
            }
        } finally {
            setLoading(false);
        }
    };

    const fieldClass = "w-full px-3 py-2 mt-1 text-sm rounded border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300";

    return (
        <div className="bg-gray-50 dark:bg-gray-900 min-h-screen">
            <Breadcrumb items={[
                { label: 'Inicio', path: '/', icon: 'fa-solid fa-house text-primary' },
                { label: 'Carrito', path: '/cart' },
                { label: 'Checkout' },
            ]} />
            <div className="container py-8">
                <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-6">
                    <i className="fa-solid fa-credit-card mr-2"></i>Checkout
                </h2>
                {error && <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 text-danger rounded text-sm">{error}</div>}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700 p-6">
                        <h3 className="text-sm font-bold text-gray-700 dark:text-gray-200 mb-4">Información de Envío</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs text-gray-500 dark:text-gray-400 uppercase font-semibold tracking-wide">Nombre</label>
                                <input type="text" value={user?.name || ''} readOnly className={fieldClass} />
                            </div>
                            <div>
                                <label className="text-xs text-gray-500 dark:text-gray-400 uppercase font-semibold tracking-wide">Email</label>
                                <input type="text" value={user?.email || ''} readOnly className={fieldClass} />
                            </div>
                            <div>
                                <label className="text-xs text-gray-500 dark:text-gray-400 uppercase font-semibold tracking-wide">Teléfono</label>
                                <input type="text" value={user?.phoneNumber || ''} readOnly className={fieldClass} />
                            </div>
                            <div>
                                <label className="text-xs text-gray-500 dark:text-gray-400 uppercase font-semibold tracking-wide">Dirección</label>
                                <input type="text" value={user?.account?.address || ''} readOnly className={fieldClass} />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700 p-5 h-fit">
                        <h3 className="text-sm font-bold text-gray-700 dark:text-gray-200 mb-4">Resumen</h3>
                        <div className="space-y-2 border-b border-gray-100 dark:border-gray-700 pb-4 text-sm">
                            {cart.map(item => (
                                <div key={item.variantId || item.id} className="flex justify-between text-gray-600 dark:text-gray-300">
                                    <span className="truncate mr-2 text-xs">
                                        {item.name} x{item.quantity}
                                        {item.variantDetails && <span className="text-gray-400 dark:text-gray-500 ml-1">({item.variantDetails})</span>}
                                    </span>
                                    <span className="whitespace-nowrap text-xs font-medium">COP {(item.price * item.quantity).toLocaleString()}</span>
                                </div>
                            ))}
                        </div>
                        <div className="flex justify-between mt-4 font-bold text-gray-800 dark:text-gray-100 text-sm">
                            <span>Total</span>
                            <span>COP {cartGrandTotal.toLocaleString()}</span>
                        </div>
                        <button
                            onClick={handlePlaceOrder}
                            disabled={loading}
                            className="w-full mt-5 py-2.5 bg-primary text-white rounded text-sm font-semibold hover:bg-primary-600 transition disabled:opacity-50">
                            {loading ? 'Procesando...' : 'Realizar Pedido'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
