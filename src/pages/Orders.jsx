import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import productService from '../services/productService';
import AccountLayout from '../components/AccountLayout';
import Breadcrumb from '../components/Breadcrumb';

// Mapeo enum name → descripción en español que retorna el backend (@JsonValue)
const STATUS_MAP = {
    PENDING: 'Pendiente',
    PROCESSING: 'En Preparacion',
    SHIPPED: 'Enviado',
    DELIVERED: 'Entregado',
    CANCELLED: 'Cancelado',
};

export default function Orders() {
    const navigate = useNavigate();
    const { isAuthenticated, user, loading: authLoading } = useAuth();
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

    const loadImageAsBase64 = (url) => {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                try {
                    const canvas = document.createElement('canvas');
                    canvas.width = img.naturalWidth;
                    canvas.height = img.naturalHeight;
                    canvas.getContext('2d').drawImage(img, 0, 0);
                    resolve(canvas.toDataURL('image/png'));
                } catch { resolve(null); }
            };
            img.onerror = () => resolve(null);
            img.src = url;
        });
    };

    const downloadPDF = async (order) => {
        try {
        const { jsPDF } = await import('jspdf');
        const { autoTable } = await import('jspdf-autotable');

        const doc = new jsPDF('p', 'pt');
        const blue = [26, 115, 232];       // #1A73E8
        const lightBlue = [232, 240, 254]; // #E8F0FE
        const pageW = doc.internal.pageSize.getWidth();

        // --- Logo ---
        let logoLoaded = false;
        try {
            const logoBase64 = await loadImageAsBase64(window.location.origin + '/assets/images/logo.png');
            if (logoBase64) { doc.addImage(logoBase64, 'PNG', 40, 25, 120, 45); logoLoaded = true; }
        } catch { /* skip logo */ }
        if (!logoLoaded) {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(18);
            doc.setTextColor(...blue);
            doc.text('Kio Gloss', 40, 55);
        }

        // --- Company info ---
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text('Kio Gloss', 170, 40);
        doc.text('kiogloss@gmail.com', 170, 55);
        doc.text('+57 300 123 4567', 170, 70);

        // --- Invoice title & number ---
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(22);
        doc.setTextColor(...blue);
        doc.text('FACTURA', pageW - 40, 42, { align: 'right' });
        doc.setFontSize(11);
        doc.setTextColor(80);
        doc.text(`N° ${String(order.id).padStart(5, '0')}`, pageW - 40, 58, { align: 'right' });
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.text(order.date || new Date().toLocaleDateString('es-CO'), pageW - 40, 73, { align: 'right' });

        // --- Separator line ---
        doc.setDrawColor(...blue);
        doc.setLineWidth(2);
        doc.line(40, 88, pageW - 40, 88);

        // --- Bill to ---
        autoTable(doc, {
            startY: 100,
            head: [['Facturar a']],
            body: [
                [user?.name || 'Cliente'],
                [user?.phoneNumber || ''],
                [user?.email || ''],
                [user?.account?.address || ''],
            ].filter(row => row[0]),
            headStyles: { fillColor: blue, fontSize: 10, font: 'helvetica' },
            bodyStyles: { textColor: [0, 0, 0], fontSize: 9, cellPadding: 4 },
            tableWidth: 200,
            margin: { left: 40 },
            theme: 'grid',
            styles: { lineColor: [220, 220, 220], lineWidth: 0.5 },
        });

        // --- Order status ---
        autoTable(doc, {
            startY: 100,
            head: [['Detalle del Pedido']],
            body: [
                [`Estado: ${order.status || 'PENDIENTE'}`],
            ],
            headStyles: { fillColor: blue, fontSize: 10, font: 'helvetica' },
            bodyStyles: { textColor: [0, 0, 0], fontSize: 9, cellPadding: 4 },
            tableWidth: 180,
            margin: { left: pageW - 220 },
            theme: 'grid',
            styles: { lineColor: [220, 220, 220], lineWidth: 0.5 },
        });

        // --- Products table ---
        const productsY = Math.max(doc.lastAutoTable?.finalY ?? 190, 190) + 20;
        const products = (order.shopping || []).map(item => ({
            descripcion: (item.name || item.title || 'Producto') + (item.variantDetails ? `\n${item.variantDetails}` : ''),
            cantidad: item.quantity || 1,
            precioUnitario: `COP ${Number(item.price).toLocaleString('es-CO')}`,
            importe: `COP ${(Number(item.price) * (item.quantity || 1)).toLocaleString('es-CO')}`,
        }));

        autoTable(doc, {
            startY: productsY,
            columns: [
                { header: 'Descripción', dataKey: 'descripcion' },
                { header: 'Cant.', dataKey: 'cantidad' },
                { header: 'Precio Unitario', dataKey: 'precioUnitario' },
                { header: 'Importe', dataKey: 'importe' },
            ],
            body: products,
            headStyles: { fillColor: blue, fontSize: 10, font: 'helvetica', halign: 'center' },
            bodyStyles: { textColor: [30, 30, 30], fontSize: 9, cellPadding: 6 },
            columnStyles: {
                0: { cellWidth: 'auto' },
                1: { halign: 'center', cellWidth: 50 },
                2: { halign: 'right', cellWidth: 110 },
                3: { halign: 'right', cellWidth: 110 },
            },
            margin: { left: 40, right: 40 },
            theme: 'striped',
            alternateRowStyles: { fillColor: [232, 240, 254] },
            styles: { lineColor: [220, 220, 220], lineWidth: 0.3 },
        });

        // --- Totals table ---
        const totalsY = (doc.lastAutoTable?.finalY ?? productsY) + 10;
        const subtotal = Number(order.amount) || 0;
        autoTable(doc, {
            startY: totalsY,
            body: [
                ['Subtotal', `COP ${subtotal.toLocaleString('es-CO')}`],
                ['Envío', 'Gratis'],
                ['TOTAL', `COP ${subtotal.toLocaleString('es-CO')}`],
            ],
            tableWidth: 220,
            margin: { left: pageW - 260 },
            theme: 'plain',
            columnStyles: {
                0: { halign: 'right', fontStyle: 'bold', fillColor: blue, textColor: [255, 255, 255], cellPadding: 6 },
                1: { halign: 'center', fillColor: lightBlue, textColor: [30, 30, 30], cellPadding: 6 },
            },
            styles: { fontSize: 10, lineColor: [220, 220, 220], lineWidth: 0.3 },
        });

        // --- Footer ---
        const footerY = doc.internal.pageSize.getHeight() - 60;
        doc.setDrawColor(...blue);
        doc.setLineWidth(1);
        doc.line(40, footerY, pageW - 40, footerY);

        doc.setFont('helvetica', 'italic');
        doc.setFontSize(9);
        doc.setTextColor(120);
        doc.text('Gracias por tu confianza en Kio Gloss', pageW / 2, footerY + 18, { align: 'center' });
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(...blue);
        doc.text('¡Gracias por tu compra! — Kio Gloss', pageW / 2, footerY + 35, { align: 'center' });

        doc.save(`factura-${order.id}.pdf`);
        } catch (err) {
            console.error('Error generando PDF:', err);
            alert('Error al generar la factura. Intenta de nuevo.');
        }
    };

    const getStatusColor = (status) => {
        // Backend retorna descripción en español (via @JsonValue); invertimos STATUS_MAP para lookup
        const colorByDescription = {
            'Pendiente':      'bg-yellow-100 text-yellow-800',
            'En Preparacion': 'bg-blue-100 text-blue-800',
            'Enviado':        'bg-primary-50 text-primary',
            'Entregado':      'bg-green-100 text-green-800',
            'Cancelado':      'bg-red-100 text-red-800',
        };
        return colorByDescription[status] || 'bg-gray-100 text-gray-800';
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
                        {filteredOrders.map(order => (
                            <div key={order.id} className="border border-gray-100 dark:border-gray-700 rounded-xl p-5">
                                <div className="flex flex-wrap justify-between items-center mb-4">
                                    <div>
                                        <span className="text-lg font-bold text-gray-800 dark:text-gray-100">Pedido #{order.id}</span>
                                        <span className={`ml-3 px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>{order.status}</span>
                                        {order.date && (
                                            <span className="ml-3 text-xs text-gray-400 dark:text-gray-500">
                                                <i className="fa-regular fa-calendar mr-1"></i>
                                                {new Date(order.date).toLocaleDateString('es-CO', { year: 'numeric', month: 'short', day: 'numeric' })}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex gap-2 mt-2 md:mt-0">
                                        <button onClick={() => downloadPDF(order)}
                                            className="px-4 py-2 bg-primary-50 dark:bg-primary/20 text-primary rounded-lg hover:bg-blue-100 dark:hover:bg-primary/30 transition text-sm">
                                            <i className="fa-solid fa-file-pdf mr-1"></i> PDF
                                        </button>
                                    </div>
                                </div>
                                <div className="text-lg font-semibold text-gray-800 dark:text-gray-100">Total: COP {order.amount}</div>
                                {order.shopping?.length > 0 && (
                                    <div className="mt-4 space-y-4 border-t border-gray-100 dark:border-gray-700 pt-4">
                                        {order.shopping.map((item, i) => (
                                            <div key={i} className="flex items-center gap-4 bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                                                <Link to={`/product/${item.slug}`} className="flex-shrink-0">
                                                    <img
                                                        src={item.image || '/assets/images/products/product1.jpg'}
                                                        alt={item.title}
                                                        className="w-16 h-16 object-cover rounded-md border border-gray-200 dark:border-gray-600 hover:opacity-80 transition"
                                                        onError={(e) => { e.target.onerror = null; e.target.src = '/assets/images/products/product1.jpg'; }}
                                                    />
                                                </Link>
                                                <div className="flex-1 min-w-0">
                                                    <Link to={`/product/${item.slug}`} className="text-sm font-semibold text-primary hover:underline truncate block">
                                                        {item.title}
                                                    </Link>
                                                    <div className="flex gap-2 text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                        {item.variantDetails && <span>{item.variantDetails}</span>}
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-sm dark:text-gray-300">x{item.quantity || 1}</div>
                                                    <div className="text-sm font-semibold text-gray-800 dark:text-gray-100">COP {item.price}</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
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
