import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useConfig } from '../context/ConfigContext';
import productService from '../services/productService';
import AccountLayout from '../components/AccountLayout';
import Breadcrumb from '../components/Breadcrumb';
import { downloadInvoicePDF } from '../utils/invoicePdf';
import { STATUS_MAP, getStatusColor } from '../utils/orderStatus';

export default function Orders() {
    const navigate = useNavigate();
    const { isAuthenticated, user, loading: authLoading } = useAuth();
    const { formatPrice, currency } = useConfig();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    // Filtros locales
    const [filterStatus, setFilterStatus] = useState('');
    const [filterDateFrom, setFilterDateFrom] = useState('');
    const [filterDateTo, setFilterDateTo] = useState('');

    useEffect(() => {
        if (authLoading) return;
        if (!isAuthenticated) { navigate('/login'); return; }
        loadOrders();
    }, [isAuthenticated, authLoading, currentPage]);

    const loadOrders = async () => {
        try {
            setLoading(true);
            const data = await productService.getOrders(currentPage, 10);
            setOrders(data.content || data || []);
            setTotalPages(data.totalPages || 1);
        } catch {
            setOrders([]);
        } finally {
            setLoading(false);
        }
    };

    // Filtrado local sobre los pedidos cargados
    const filteredOrders = orders.filter(order => {
        if (filterStatus && order.status !== STATUS_MAP[filterStatus]) return false;
        if (filterDateFrom) {
            const orderDate = new Date(order.date);
            const fromDate = new Date(filterDateFrom);
            if (orderDate < fromDate) return false;
        }
        if (filterDateTo) {
            const orderDate = new Date(order.date);
            const toDate = new Date(filterDateTo);
            toDate.setHours(23, 59, 59, 999);
            if (orderDate > toDate) return false;
        }
        return true;
    });

    const hasActiveFilters = filterStatus || filterDateFrom || filterDateTo;

    const clearFilters = () => {
        setFilterStatus('');
        setFilterDateFrom('');
        setFilterDateTo('');
        setCurrentPage(0);
    };

    const breadcrumb = (
        <Breadcrumb items={[
            { label: 'Inicio', path: '/', icon: 'fa-solid fa-house text-primary' },
            { label: 'Mi Cuenta', path: '/account' },
            { label: 'Mis Pedidos' },
        ]} />
    );

    if (loading) return (
        <AccountLayout breadcrumb={breadcrumb}>
            <div className="flex justify-center items-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        </AccountLayout>
    );

    return (
        <AccountLayout breadcrumb={breadcrumb}>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-6">
                    <i className="fa-solid fa-box mr-2"></i>Mis Pedidos
                </h2>

                {/* ── Barra de filtros ── */}
                <div className="flex flex-wrap gap-3 mb-6 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl border border-gray-100 dark:border-gray-700">
                    {/* Filtro estado */}
                    <div className="flex flex-col gap-1 min-w-[160px]">
                        <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Estado</label>
                        <select
                            value={filterStatus}
                            onChange={e => { setFilterStatus(e.target.value); setCurrentPage(0); }}
                            className="text-sm px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 focus:ring-1 focus:ring-primary focus:border-primary focus:outline-none"
                        >
                            <option value="">Todos</option>
                            <option value="PENDING">Pendiente</option>
                            <option value="PROCESSING">En proceso</option>
                            <option value="SHIPPED">Enviado</option>
                            <option value="DELIVERED">Entregado</option>
                            <option value="CANCELLED">Cancelado</option>
                        </select>
                    </div>

                    {/* Filtro fecha desde */}
                    <div className="flex flex-col gap-1 min-w-[160px]">
                        <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Desde</label>
                        <input
                            type="date"
                            value={filterDateFrom}
                            onChange={e => { setFilterDateFrom(e.target.value); setCurrentPage(0); }}
                            className="text-sm px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 focus:ring-1 focus:ring-primary focus:border-primary focus:outline-none"
                        />
                    </div>

                    {/* Filtro fecha hasta */}
                    <div className="flex flex-col gap-1 min-w-[160px]">
                        <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Hasta</label>
                        <input
                            type="date"
                            value={filterDateTo}
                            onChange={e => { setFilterDateTo(e.target.value); setCurrentPage(0); }}
                            className="text-sm px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 focus:ring-1 focus:ring-primary focus:border-primary focus:outline-none"
                        />
                    </div>

                    {/* Limpiar filtros */}
                    {hasActiveFilters && (
                        <div className="flex items-end">
                            <button
                                onClick={clearFilters}
                                className="flex items-center gap-1.5 text-sm px-3 py-2 text-gray-500 dark:text-gray-400 hover:text-danger dark:hover:text-danger border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 transition"
                            >
                                <i className="fa-solid fa-xmark text-xs"></i>
                                Limpiar filtros
                            </button>
                        </div>
                    )}

                    {/* Contador de resultados */}
                    <div className="flex items-end ml-auto">
                        <span className="text-xs text-gray-400 dark:text-gray-500">
                            {filteredOrders.length} {filteredOrders.length === 1 ? 'pedido' : 'pedidos'}
                            {hasActiveFilters ? ' encontrados' : ' en total'}
                        </span>
                    </div>
                </div>

                {orders.length === 0 ? (
                    <div className="py-12 text-center">
                        <i className="fa-solid fa-box-open text-6xl text-gray-300 dark:text-gray-600 mb-4"></i>
                        <h3 className="text-xl text-gray-600 dark:text-gray-300">No tienes pedidos aún</h3>
                        <Link to="/shop" className="mt-6 inline-block px-8 py-3 bg-primary text-white rounded-lg hover:bg-primary-600 transition">
                            Comprar Ahora
                        </Link>
                    </div>
                ) : filteredOrders.length === 0 ? (
                    <div className="py-12 text-center">
                        <i className="fa-solid fa-filter text-5xl text-gray-300 dark:text-gray-600 mb-4"></i>
                        <h3 className="text-lg text-gray-600 dark:text-gray-300 mb-2">No hay pedidos que coincidan</h3>
                        <p className="text-sm text-gray-400 dark:text-gray-500 mb-4">Probá cambiando los filtros de búsqueda</p>
                        <button onClick={clearFilters} className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-600 transition text-sm">
                            Limpiar filtros
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filteredOrders.map(order => {
                            const items = order.shopping || [];
                            const itemCount = items.reduce((acc, item) => acc + (item.quantity || 1), 0);
                            return (
                                <div key={order.id} className="border border-gray-100 dark:border-gray-700 rounded-xl p-5 hover:border-primary/40 transition">
                                    <div className="flex flex-wrap justify-between items-center gap-3">
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-3">
                                                <Link to={`/orders/${order.id}`} className="text-lg font-bold text-gray-800 dark:text-gray-100 hover:text-primary transition">
                                                    Pedido #{order.id}
                                                </Link>
                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>{order.status}</span>
                                                {order.date && (
                                                    <span className="text-xs text-gray-400 dark:text-gray-500">
                                                        <i className="fa-regular fa-calendar mr-1"></i>
                                                        {new Date(order.date).toLocaleDateString('es-CO', { year: 'numeric', month: 'short', day: 'numeric' })}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-4 mt-3">
                                                {/* Miniaturas de los primeros productos */}
                                                {items.length > 0 && (
                                                    <div className="flex -space-x-2">
                                                        {items.slice(0, 4).map((item, i) => (
                                                            <img
                                                                key={i}
                                                                src={item.image || '/assets/images/products/product1.jpg'}
                                                                alt={item.title}
                                                                title={item.title}
                                                                className="w-9 h-9 object-cover rounded-full border-2 border-white dark:border-gray-800"
                                                                onError={(e) => { e.target.onerror = null; e.target.src = '/assets/images/products/product1.jpg'; }}
                                                            />
                                                        ))}
                                                        {items.length > 4 && (
                                                            <span className="w-9 h-9 rounded-full border-2 border-white dark:border-gray-800 bg-gray-100 dark:bg-gray-700 text-[10px] font-semibold text-gray-500 dark:text-gray-300 flex items-center justify-center">
                                                                +{items.length - 4}
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                                <span className="text-xs text-gray-400 dark:text-gray-500">
                                                    {itemCount} {itemCount === 1 ? 'producto' : 'productos'}
                                                </span>
                                                <span className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                                                    {formatPrice(order.amount)}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => downloadInvoicePDF(order, user, currency)}
                                                className="px-4 py-2 bg-primary-50 dark:bg-primary/20 text-primary rounded-lg hover:bg-blue-100 dark:hover:bg-primary/30 transition text-sm"
                                            >
                                                <i className="fa-solid fa-file-pdf mr-1"></i> PDF
                                            </button>
                                            <Link
                                                to={`/orders/${order.id}`}
                                                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-600 transition text-sm"
                                            >
                                                <i className="fa-solid fa-eye mr-1"></i> Ver detalle
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {totalPages > 1 && (
                    <div className="flex justify-center items-center mt-6 gap-2">
                        <button
                            onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
                            disabled={currentPage === 0}
                            className="px-4 py-2 text-sm bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-200 rounded hover:border-primary hover:text-primary transition disabled:opacity-40">
                            <i className="fa-solid fa-chevron-left mr-1"></i> Anterior
                        </button>
                        <span className="px-4 py-2 text-sm text-gray-600 dark:text-gray-300">
                            {currentPage + 1} / {totalPages}
                        </span>
                        <button
                            onClick={() => setCurrentPage(p => Math.min(totalPages - 1, p + 1))}
                            disabled={currentPage >= totalPages - 1}
                            className="px-4 py-2 text-sm bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-200 rounded hover:border-primary hover:text-primary transition disabled:opacity-40">
                            Siguiente <i className="fa-solid fa-chevron-right ml-1"></i>
                        </button>
                    </div>
                )}
            </div>
        </AccountLayout>
    );
}
