import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import productService from '../services/productService';
import cartService from '../services/cartService';
import Breadcrumb from '../components/Breadcrumb';
import PayPalButton from '../components/PayPalButton';
import Swal from 'sweetalert2';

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

    const processOrder = async (orderStatus = 'PENDING', paypalData = null) => {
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
                status: orderStatus,
            });

            await clearCart();
            
            Swal.fire({
                title: '¡Enhorabuena!',
                text: orderStatus === 'PROCESSING' ? 'Tu pago fue procesado y el pedido ha sido creado.' : 'Pedido realizado correctamente.',
                icon: 'success',
                confirmButtonColor: '#3085d6',
            });

            navigate('/orders');
        } catch (err) {
            console.error('Error creating order', err);
            const msg = err?.response?.data?.message || err?.message || '';
            if (msg.includes('Stock insuficiente')) {
                setError(msg);
                Swal.fire('Error', msg, 'error');
            } else {
                setError('Error al procesar el pedido. Intenta de nuevo.');
                Swal.fire('Error', 'No se pudo crear el pedido.', 'error');
            }
        } finally {
            setLoading(false);
        }
    };

    const handlePayPalSuccess = (paypalOrder) => {
        processOrder('PROCESSING', paypalOrder);
    };

    const handlePayPalError = (err) => {
        setError('Hubo un error con el pago de PayPal. Por favor intenta de nuevo.');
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

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                    {/* Columna Izquierda: Formulario + PayPal */}
                    <div className="md:col-span-2 space-y-6">
                        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700 p-6">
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

                        {/* PayPal Seccion - Movida a la izquierda */}
                        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700 p-6">
                            <h4 className="text-sm font-bold text-gray-700 dark:text-gray-200 mb-6 flex items-center">
                                <i className="fa-brands fa-paypal text-blue-500 mr-2 text-lg"></i>
                                Pagar con PayPal
                            </h4>
                            <div className="max-w-full">
                                <PayPalButton 
                                    amount={cartGrandTotal}
                                    onSuccess={handlePayPalSuccess}
                                    onError={handlePayPalError}
                                    description={`Pedido de ${user?.name} - Kiogloss`}
                                />
                            </div>
                            <div className="mt-4 flex items-center justify-between border-t border-gray-100 dark:border-gray-700 pt-4">
                                <span className="text-xs text-gray-400 italic">* El total se convertirá a USD para procesar con PayPal</span>
                                <button
                                    onClick={() => processOrder('PENDING')}
                                    disabled={loading}
                                    className="text-primary hover:text-primary-600 text-xs font-bold transition disabled:opacity-50 uppercase tracking-tight">
                                    {loading ? 'Procesando...' : 'O pagar después'}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Columna Derecha: Resumen (Sticky) */}
                    <div className="md:sticky md:top-24 space-y-4">
                        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700 p-5 shadow-sm">
                            <h3 className="text-sm font-bold text-gray-700 dark:text-gray-200 mb-4 flex justify-between items-center">
                                <span>Resumen del Pedido</span>
                                <span className="bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 px-2 py-0.5 rounded text-[10px] uppercase">{cartTotalItems} items</span>
                            </h3>
                            <div className="space-y-3 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar border-b border-gray-100 dark:border-gray-700 pb-4 text-sm">
                                {cart.map(item => (
                                    <div key={item.variantId || item.id} className="flex justify-between text-gray-600 dark:text-gray-300 group">
                                        <div className="flex flex-col min-w-0 pr-2">
                                            <span className="truncate text-xs font-medium group-hover:text-primary transition-colors">
                                                {item.name}
                                            </span>
                                            <span className="text-[10px] text-gray-400">
                                                Cant: {item.quantity} {item.variantDetails && `• ${item.variantDetails}`}
                                            </span>
                                        </div>
                                        <span className="whitespace-nowrap text-xs font-semibold text-gray-700 dark:text-gray-200">
                                            COP {(item.price * item.quantity).toLocaleString()}
                                        </span>
                                    </div>
                                ))}
                            </div>
                            <div className="pt-4 space-y-2">
                                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                                    <span>Subtotal</span>
                                    <span>COP {cartGrandTotal.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                                    <span>Envío</span>
                                    <span className="text-green-500 font-medium">Gratis</span>
                                </div>
                                <div className="flex justify-between pt-2 font-bold text-gray-800 dark:text-gray-100 text-base border-t border-gray-50 dark:border-gray-700">
                                    <span>Total</span>
                                    <span className="text-primary">COP {cartGrandTotal.toLocaleString()}</span>
                                </div>
                            </div>
                        </div>
                        
                        <div className="p-4 bg-primary/5 dark:bg-primary/10 border border-primary/10 rounded-lg">
                            <p className="text-[11px] text-gray-500 dark:text-gray-400 text-center leading-relaxed">
                                <i className="fa-solid fa-shield-halved mr-1 text-primary"></i>
                                Tu compra está protegida. Al realizar el pedido aceptas nuestros términos y condiciones.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
