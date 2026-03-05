import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import productService from '../services/productService';
import Breadcrumb from '../components/Breadcrumb';

export default function Checkout() {
    const navigate = useNavigate();
    const { isAuthenticated, user, accountId } = useAuth();
    const { cart, clearCart } = useCart();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!isAuthenticated) { navigate('/login'); return; }
        if (cart.length === 0) { navigate('/cart'); return; }
    }, [isAuthenticated, cart.length, navigate]);

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const handlePlaceOrder = async () => {
        if (!accountId) { setError('No se pudo obtener la cuenta. Inicia sesión de nuevo.'); return; }
        setLoading(true); setError('');
        try {
            const shopping = cart.map(item => ({
                product: item.variantId,
                quantity: item.quantity,
                price: item.price,
            }));
            await productService.createOrder({
                account: accountId,
                shopping,
                amount: total,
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

    return (
        <div className="bg-[#F7E6FE]">
            <Breadcrumb items={[
                { label: 'Inicio', path: '/', icon: 'fa-solid fa-house text-[#610361]' },
                { label: 'Carrito', path: '/cart' },
                { label: 'Checkout' },
            ]} />
            <div className="container py-8">
                <h2 className="text-3xl font-bold text-[#610361] font-winkySans mb-6">
                    <i className="fa-solid fa-credit-card mr-2"></i>Checkout
                </h2>
                {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded text-sm">{error}</div>}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 bg-white rounded-xl shadow p-6">
                        <h3 className="text-lg font-bold text-[#610361] mb-4 font-winkySans">Información de Envío</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm text-gray-500 font-winkySans">Nombre</label>
                                <input type="text" value={user?.name || ''} readOnly
                                    className="w-full px-4 py-2 mt-1 rounded-lg border border-gray-200 bg-gray-50" />
                            </div>
                            <div>
                                <label className="text-sm text-gray-500 font-winkySans">Email</label>
                                <input type="text" value={user?.email || ''} readOnly
                                    className="w-full px-4 py-2 mt-1 rounded-lg border border-gray-200 bg-gray-50" />
                            </div>
                            <div>
                                <label className="text-sm text-gray-500 font-winkySans">Teléfono</label>
                                <input type="text" value={user?.phoneNumber || ''} readOnly
                                    className="w-full px-4 py-2 mt-1 rounded-lg border border-gray-200 bg-gray-50" />
                            </div>
                            <div>
                                <label className="text-sm text-gray-500 font-winkySans">Dirección</label>
                                <input type="text" value={user?.account?.address || ''} readOnly
                                    className="w-full px-4 py-2 mt-1 rounded-lg border border-gray-200 bg-gray-50" />
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-xl shadow p-6 h-fit">
                        <h3 className="text-lg font-bold text-[#610361] mb-4 font-winkySans">Resumen</h3>
                        <div className="space-y-3 border-b border-gray-200 pb-4">
                            {cart.map(item => (
                                <div key={item.variantId || item.id} className="flex justify-between text-sm text-gray-600 font-winkySans">
                                    <span className="truncate mr-2">
                                        {item.name} x{item.quantity}
                                        {item.variantDetails && <span className="text-xs text-gray-400 ml-1">({item.variantDetails})</span>}
                                    </span>
                                    <span className="whitespace-nowrap">COP {item.price * item.quantity}</span>
                                </div>
                            ))}
                        </div>
                        <div className="flex justify-between mt-4 text-xl font-bold text-[#610361] font-winkySans">
                            <span>Total</span>
                            <span>COP {total}</span>
                        </div>
                        <button onClick={handlePlaceOrder} disabled={loading}
                            className="w-full mt-6 py-3 bg-[#610361] text-white rounded-lg hover:bg-[#500250] transition font-semibold font-winkySans disabled:opacity-50">
                            {loading ? 'Procesando...' : 'Realizar Pedido'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
