import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useConfig } from '../context/ConfigContext';
import productService from '../services/productService';
import cartService from '../services/cartService';
import configService from '../services/configService';
import addressService, { formatAddress } from '../services/addressService';
import Breadcrumb from '../components/Breadcrumb';
import PayPalButton from '../components/PayPalButton';
import Swal from 'sweetalert2';

export default function Checkout() {
    const navigate = useNavigate();
    const { isAuthenticated, user } = useAuth();
    const { cart, cartTotalItems, cartGrandTotal, clearCart } = useCart();
    const { formatPrice, currency } = useConfig();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [addresses, setAddresses] = useState([]);
    const [selectedAddressId, setSelectedAddressId] = useState(null);
    const [loadingAddresses, setLoadingAddresses] = useState(true);

    // Formas de entrega que ofrece la tienda + si el carrito necesita entrega física
    const [deliveryMethods, setDeliveryMethods] = useState([]);
    const [selectedDeliveryMethod, setSelectedDeliveryMethod] = useState(null);
    const [cartRequiresShipping, setCartRequiresShipping] = useState(false);

    const selectedMethodObj = deliveryMethods.find(m => m.code === selectedDeliveryMethod);
    const needsAddress = cartRequiresShipping && selectedMethodObj?.requiresAddress;

    useEffect(() => {
        if (!isAuthenticated) { navigate('/login'); return; }
        if (cartTotalItems === 0 && cart.length === 0) { navigate('/cart'); return; }
    }, [isAuthenticated, cartTotalItems, cart.length, navigate]);

    useEffect(() => {
        if (!isAuthenticated) return;
        addressService.getAddresses()
            .then(data => {
                setAddresses(data);
                // Preseleccionar la predeterminada (viene primera desde el backend)
                const defaultAddr = data.find(a => a.isDefault) || data[0];
                if (defaultAddr) setSelectedAddressId(defaultAddr.id);
            })
            .catch(() => setError('No se pudieron cargar tus direcciones'))
            .finally(() => setLoadingAddresses(false));
    }, [isAuthenticated]);

    // Config de la tienda + si algún ítem del carrito COMPLETO necesita envío.
    // Se mira todo el carrito (no solo la página visible) para no equivocarnos.
    useEffect(() => {
        if (!isAuthenticated) return;
        Promise.all([configService.getConfig(), cartService.getAllCartItems()])
            .then(([config, items]) => {
                const methods = config.deliveryMethods || [];
                setDeliveryMethods(methods);
                const requiresShipping = items.some(i => i.requiresShipping !== false);
                setCartRequiresShipping(requiresShipping);
                // Preseleccionar la primera forma de entrega que ofrece la tienda
                if (requiresShipping && methods.length > 0) {
                    setSelectedDeliveryMethod(methods[0].code);
                }
            })
            .catch(() => setError('No se pudo cargar la configuración de entrega'));
    }, [isAuthenticated]);

    /**
     * Arma el payload que espera el backend: QUÉ se compra, CÓMO se entrega
     * y (si aplica) A DÓNDE. El monto, el precio y el estado los pone el servidor.
     */
    const buildOrderPayload = async () => {
        if (cartRequiresShipping) {
            if (!selectedDeliveryMethod) {
                setError('Elegí una forma de entrega antes de continuar.');
                Swal.fire('Falta la forma de entrega', 'Seleccioná cómo querés recibir tu pedido.', 'warning');
                throw new Error('Falta la forma de entrega');
            }
            if (needsAddress && !selectedAddressId) {
                setError('Seleccioná una dirección de envío antes de continuar.');
                Swal.fire('Falta la dirección', 'Agregá o seleccioná una dirección de envío para tu pedido.', 'warning');
                throw new Error('Falta la dirección de envío');
            }
        }
        // Traer TODOS los ítems del carrito (no solo la página actual)
        const allItems = isAuthenticated
            ? await cartService.getAllCartItems()
            : cart;

        return {
            shopping: allItems.map(item => ({
                product: item.variantId,
                quantity: item.quantity,
            })),
            // Solo el envío a domicilio lleva dirección; el resto se coordina.
            addressId: needsAddress ? selectedAddressId : null,
            deliveryMethod: cartRequiresShipping ? selectedDeliveryMethod : null,
        };
    };

    // "Pagar después": crea la orden en estado PENDING (lo decide el servidor)
    const processOrder = async () => {
        setLoading(true); setError('');
        try {
            const payload = await buildOrderPayload();
            await productService.createOrder(payload);
            await clearCart();

            Swal.fire({
                title: '¡Enhorabuena!',
                text: 'Pedido realizado correctamente.',
                icon: 'success',
                confirmButtonColor: '#3085d6',
            });

            navigate('/orders');
        } catch (err) {
            console.error('Error creating order', err);
            showOrderError(err);
        } finally {
            setLoading(false);
        }
    };

    // El backend ya capturó y verificó el pago; acá solo actualizamos la UI
    const handlePayPalSuccess = async () => {
        await clearCart();
        Swal.fire({
            title: '¡Enhorabuena!',
            text: 'Tu pago fue procesado y el pedido ha sido creado.',
            icon: 'success',
            confirmButtonColor: '#3085d6',
        });
        navigate('/orders');
    };

    const handlePayPalError = (err) => {
        showOrderError(err, 'Hubo un error con el pago de PayPal. Por favor intenta de nuevo.');
    };

    // El usuario cerró el popup sin pagar: el backend ya canceló la orden.
    const handlePayPalCancelled = () => {
        setError('Cancelaste el pago. Podés volver a intentarlo cuando quieras.');
    };

    const showOrderError = (err, fallback = 'Error al procesar el pedido. Intenta de nuevo.') => {
        const msg = err?.response?.data?.message || err?.message || '';
        if (msg.includes('Stock insuficiente')) {
            setError(msg);
            Swal.fire('Error', msg, 'error');
        } else if (!msg.includes('Falta la dirección') && !msg.includes('Falta la forma de entrega')) {
            setError(fallback);
            Swal.fire('Error', fallback, 'error');
        }
    };

    const fieldClass = "w-full px-3 py-2 mt-1 text-sm rounded border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300";

    const methodIcon = (code) => {
        if (code === 'SHIPPING') return 'fa-solid fa-truck';
        if (code === 'PICKUP') return 'fa-solid fa-store';
        return 'fa-solid fa-comments';
    };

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
                            <h3 className="text-sm font-bold text-gray-700 dark:text-gray-200 mb-4">Datos de contacto</h3>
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
                            </div>

                            {/* Forma de entrega: solo si el carrito tiene algo físico */}
                            {cartRequiresShipping ? (
                                <div className="mt-6">
                                    <label className="text-xs text-gray-500 dark:text-gray-400 uppercase font-semibold tracking-wide mb-2 block">Forma de entrega</label>
                                    <div className="space-y-2">
                                        {deliveryMethods.map(m => (
                                            <label key={m.code}
                                                className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition
                                                    ${selectedDeliveryMethod === m.code
                                                        ? 'border-primary bg-primary/5 dark:bg-primary/10'
                                                        : 'border-gray-200 dark:border-gray-600 hover:border-primary/40'}`}>
                                                <input
                                                    type="radio"
                                                    name="deliveryMethod"
                                                    checked={selectedDeliveryMethod === m.code}
                                                    onChange={() => setSelectedDeliveryMethod(m.code)}
                                                    className="mt-1 accent-[var(--color-primary,#2563eb)]"
                                                />
                                                <div className="min-w-0 text-sm">
                                                    <span className="font-medium text-gray-700 dark:text-gray-200">
                                                        <i className={`${methodIcon(m.code)} mr-2 text-primary`}></i>{m.label}
                                                    </span>
                                                    {m.code === 'TO_ARRANGE' && (
                                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                                            Coordinás el lugar y la fecha con la tienda por el chat después de la compra.
                                                        </p>
                                                    )}
                                                    {m.code === 'PICKUP' && (
                                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                                            Retirás tu pedido en el local de la tienda.
                                                        </p>
                                                    )}
                                                </div>
                                            </label>
                                        ))}
                                    </div>

                                    {/* Selector de dirección: solo cuando el método la necesita */}
                                    {needsAddress && (
                                        <div className="mt-5">
                                            <div className="flex items-center justify-between mb-2">
                                                <label className="text-xs text-gray-500 dark:text-gray-400 uppercase font-semibold tracking-wide">Dirección de envío</label>
                                                <Link to="/addresses" className="text-xs text-primary font-semibold hover:underline">
                                                    <i className="fa-solid fa-plus mr-1"></i>Gestionar direcciones
                                                </Link>
                                            </div>
                                            {loadingAddresses ? (
                                                <div className="text-sm text-gray-400 py-3">Cargando direcciones...</div>
                                            ) : addresses.length === 0 ? (
                                                <div className="p-4 rounded border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 text-sm text-amber-700 dark:text-amber-400">
                                                    <i className="fa-solid fa-triangle-exclamation mr-2"></i>
                                                    No tenés direcciones guardadas.{' '}
                                                    <Link to="/addresses" className="font-semibold underline">Agregá una dirección</Link>{' '}
                                                    para poder completar tu pedido.
                                                </div>
                                            ) : (
                                                <div className="space-y-2">
                                                    {addresses.map(addr => (
                                                        <label key={addr.id}
                                                            className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition
                                                                ${selectedAddressId === addr.id
                                                                    ? 'border-primary bg-primary/5 dark:bg-primary/10'
                                                                    : 'border-gray-200 dark:border-gray-600 hover:border-primary/40'}`}>
                                                            <input
                                                                type="radio"
                                                                name="shippingAddress"
                                                                checked={selectedAddressId === addr.id}
                                                                onChange={() => setSelectedAddressId(addr.id)}
                                                                className="mt-1 accent-[var(--color-primary,#2563eb)]"
                                                            />
                                                            <div className="min-w-0 text-sm">
                                                                <div className="flex items-center gap-2 flex-wrap">
                                                                    <span className="font-medium text-gray-700 dark:text-gray-200">{addr.addressLine1}</span>
                                                                    {addr.isDefault && (
                                                                        <span className="text-[10px] uppercase font-bold bg-primary text-white px-2 py-0.5 rounded-full">
                                                                            Predeterminada
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{formatAddress(addr)}</p>
                                                            </div>
                                                        </label>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="mt-6 p-4 rounded-lg border border-primary/10 bg-primary/5 dark:bg-primary/10 text-sm text-gray-600 dark:text-gray-300">
                                    <i className="fa-solid fa-cloud-arrow-down mr-2 text-primary"></i>
                                    Tu pedido es digital: no requiere entrega física ni dirección de envío.
                                </div>
                            )}
                        </div>

                        {/* PayPal Seccion - Movida a la izquierda */}
                        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700 p-6">
                            <h4 className="text-sm font-bold text-gray-700 dark:text-gray-200 mb-6 flex items-center">
                                <i className="fa-brands fa-paypal text-blue-500 mr-2 text-lg"></i>
                                Pagar con PayPal
                            </h4>
                            <div className="max-w-full">
                                <PayPalButton
                                    getPayload={buildOrderPayload}
                                    onSuccess={handlePayPalSuccess}
                                    onError={handlePayPalError}
                                    onCancelled={handlePayPalCancelled}
                                />
                            </div>
                            <div className="mt-4 flex items-center justify-between border-t border-gray-100 dark:border-gray-700 pt-4">
                                <span className="text-xs text-gray-400 italic">
                                    {currency === 'USD' ? ' ' : '* El total se convertirá a USD para procesar con PayPal'}
                                </span>
                                <button
                                    onClick={() => processOrder()}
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
                                            {formatPrice(item.price * item.quantity)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                            <div className="pt-4 space-y-2">
                                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                                    <span>Subtotal</span>
                                    <span>{formatPrice(cartGrandTotal)}</span>
                                </div>
                                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                                    <span>Envío</span>
                                    <span className="text-green-500 font-medium">Gratis</span>
                                </div>
                                <div className="flex justify-between pt-2 font-bold text-gray-800 dark:text-gray-100 text-base border-t border-gray-50 dark:border-gray-700">
                                    <span>Total</span>
                                    <span className="text-primary">{formatPrice(cartGrandTotal)}</span>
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
