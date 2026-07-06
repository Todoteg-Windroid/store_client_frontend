import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import { useConfig } from '../context/ConfigContext';
import productService from '../services/productService';
import AccountLayout from '../components/AccountLayout';
import Breadcrumb from '../components/Breadcrumb';
import { downloadInvoicePDF } from '../utils/invoicePdf';
import { getStatusColor } from '../utils/orderStatus';

export default function OrderDetail() {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated, user, loading: authLoading } = useAuth();
    const { openChat } = useChat();
    const { formatPrice, currency } = useConfig();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);

    useEffect(() => {
        if (authLoading) return;
        if (!isAuthenticated) { navigate('/login'); return; }

        let cancelled = false;
        setLoading(true);
        setNotFound(false);
        productService.getOrderById(orderId)
            .then(data => { if (!cancelled) setOrder(data); })
            .catch(() => { if (!cancelled) setNotFound(true); })
            .finally(() => { if (!cancelled) setLoading(false); });

        return () => { cancelled = true; };
    }, [isAuthenticated, authLoading, orderId]);

    const breadcrumb = (
        <Breadcrumb items={[
            { label: 'Inicio', path: '/', icon: 'fa-solid fa-house text-primary' },
            { label: 'Mi Cuenta', path: '/account' },
            { label: 'Mis Pedidos', path: '/orders' },
            { label: `Pedido #${orderId}` },
        ]} />
    );

    if (loading) return (
        <AccountLayout breadcrumb={breadcrumb}>
            <div className="flex justify-center items-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        </AccountLayout>
    );

    if (notFound || !order) return (
        <AccountLayout breadcrumb={breadcrumb}>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6 py-12 text-center">
                <i className="fa-solid fa-box-open text-6xl text-gray-300 dark:text-gray-600 mb-4"></i>
                <h3 className="text-xl text-gray-600 dark:text-gray-300 mb-2">Pedido no encontrado</h3>
                <p className="text-sm text-gray-400 dark:text-gray-500 mb-6">
                    El pedido no existe o no pertenece a tu cuenta
                </p>
                <Link to="/orders" className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary-600 transition text-sm">
                    <i className="fa-solid fa-arrow-left mr-2"></i>Volver a Mis Pedidos
                </Link>
            </div>
        </AccountLayout>
    );

    const itemCount = (order.shopping || []).reduce((acc, item) => acc + (item.quantity || 1), 0);

    return (
        <AccountLayout breadcrumb={breadcrumb}>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
                {/* ── Encabezado ── */}
                <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                            <i className="fa-solid fa-box mr-2"></i>Pedido #{order.id}
                        </h2>
                        <div className="flex flex-wrap items-center gap-3 mt-2">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                                {order.status}
                            </span>
                            {order.date && (
                                <span className="text-xs text-gray-400 dark:text-gray-500">
                                    <i className="fa-regular fa-calendar mr-1"></i>
                                    {new Date(order.date).toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                </span>
                            )}
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => navigate('/orders')}
                            className="px-4 py-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-200 rounded-lg hover:border-primary hover:text-primary transition text-sm"
                        >
                            <i className="fa-solid fa-arrow-left mr-1"></i> Volver
                        </button>
                        <button
                            onClick={() => downloadInvoicePDF(order, user, currency)}
                            className="px-4 py-2 bg-primary-50 dark:bg-primary/20 text-primary rounded-lg hover:bg-blue-100 dark:hover:bg-primary/30 transition text-sm"
                        >
                            <i className="fa-solid fa-file-pdf mr-1"></i> Descargar factura
                        </button>
                    </div>
                </div>

                {/* ── Datos de entrega y resumen ── */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div className="border border-gray-100 dark:border-gray-700 rounded-xl p-4">
                        <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
                            <i className="fa-solid fa-location-dot mr-2 text-primary"></i>Datos de entrega
                        </h3>
                        <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">{order.user?.name}</p>
                        {order.user?.phoneNumber && (
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                <i className="fa-solid fa-phone mr-2 text-xs"></i>{order.user.phoneNumber}
                            </p>
                        )}
                        {order.deliveryMethodLabel && (
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                <i className="fa-solid fa-truck mr-2 text-xs"></i>{order.deliveryMethodLabel}
                            </p>
                        )}
                        {order.user?.address && (
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                <i className="fa-solid fa-house mr-2 text-xs"></i>{order.user.address}
                            </p>
                        )}
                        {/* Pedido digital: sin método de entrega ni dirección física */}
                        {!order.deliveryMethod && !order.user?.address && (
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                <i className="fa-solid fa-cloud-arrow-down mr-2 text-xs"></i>Entrega digital
                            </p>
                        )}
                        {/* Chat con la tienda: para "acordar por chat" y para pedidos digitales */}
                        {(order.deliveryMethod === 'TO_ARRANGE' || (!order.deliveryMethod && !order.user?.address)) && (
                            <button
                                onClick={openChat}
                                className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline">
                                <i className="fa-solid fa-comments"></i>
                                {order.deliveryMethod === 'TO_ARRANGE'
                                    ? 'Coordiná la entrega con la tienda por el chat'
                                    : 'Coordiná el acceso a tu compra con la tienda por el chat'}
                            </button>
                        )}
                    </div>
                    <div className="border border-gray-100 dark:border-gray-700 rounded-xl p-4">
                        <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
                            <i className="fa-solid fa-receipt mr-2 text-primary"></i>Resumen
                        </h3>
                        <div className="space-y-1 text-sm">
                            <div className="flex justify-between text-gray-500 dark:text-gray-400">
                                <span>Productos ({itemCount})</span>
                                <span>{formatPrice(order.amount)}</span>
                            </div>
                            <div className="flex justify-between text-gray-500 dark:text-gray-400">
                                <span>Envío</span>
                                <span className="text-green-600 dark:text-green-400">Gratis</span>
                            </div>
                            <div className="flex justify-between font-bold text-gray-800 dark:text-gray-100 pt-2 border-t border-gray-100 dark:border-gray-700 mt-2">
                                <span>Total</span>
                                <span>{formatPrice(order.amount)}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── Productos ── */}
                <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
                    <i className="fa-solid fa-bag-shopping mr-2 text-primary"></i>Productos del pedido
                </h3>
                <div className="space-y-3">
                    {(order.shopping || []).map((item, i) => (
                        <div key={i} className="flex items-center gap-4 bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                            <Link to={`/product/${item.slug}`} className="flex-shrink-0">
                                <img
                                    src={item.image || '/assets/images/products/product1.jpg'}
                                    alt={item.title}
                                    className="w-20 h-20 object-cover rounded-md border border-gray-200 dark:border-gray-600 hover:opacity-80 transition"
                                    onError={(e) => { e.target.onerror = null; e.target.src = '/assets/images/products/product1.jpg'; }}
                                />
                            </Link>
                            <div className="flex-1 min-w-0">
                                <Link to={`/product/${item.slug}`} className="text-sm font-semibold text-primary hover:underline truncate block">
                                    {item.title}
                                </Link>
                                {item.variantDetails && (
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{item.variantDetails}</p>
                                )}
                                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                                    {formatPrice(item.price)} c/u
                                </p>
                            </div>
                            <div className="text-right flex-shrink-0">
                                <div className="text-sm dark:text-gray-300">x{item.quantity || 1}</div>
                                <div className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                                    {formatPrice(Number(item.price) * (item.quantity || 1))}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </AccountLayout>
    );
}
