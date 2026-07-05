import { useEffect, useRef, useState } from 'react';
import paymentService from '../services/paymentService';

const PAYPAL_CLIENT_ID = import.meta.env.VITE_PAYPAL_CLIENT_ID;

/**
 * Botón de PayPal con flujo server-side:
 * - createOrder: le pide al BACKEND que cree la orden (él calcula el monto
 *   desde la BD y lo convierte a USD). El navegador solo recibe el ID.
 * - onApprove: le pide al BACKEND que capture; la orden se confirma solo
 *   si PayPal verifica el pago del lado del servidor.
 *
 * @param getPayload  async () => ({ shopping, addressId }) — puede lanzar
 *                    un Error con mensaje para abortar (ej. sin dirección).
 */
export default function PayPalButton({ getPayload, onSuccess, onError, onCancelled }) {
    const paypalRef = useRef();
    const [scriptLoaded, setScriptLoaded] = useState(false);

    // Refs para usar siempre la última versión de los callbacks sin
    // re-renderizar los botones de PayPal en cada render del padre
    const callbacksRef = useRef({ getPayload, onSuccess, onError, onCancelled });
    useEffect(() => {
        callbacksRef.current = { getPayload, onSuccess, onError, onCancelled };
    });

    useEffect(() => {
        if (window.paypal) {
            setScriptLoaded(true);
            return;
        }

        const script = document.createElement("script");
        script.src = `https://www.paypal.com/sdk/js?client-id=${PAYPAL_CLIENT_ID}&currency=USD`;
        script.async = true;
        script.onload = () => setScriptLoaded(true);
        document.body.appendChild(script);

        return () => {
            // No quitamos el script para evitar recargas innecesarias si se vuelve a montar el componente
        };
    }, []);

    useEffect(() => {
        if (!scriptLoaded || !paypalRef.current) return;

        // Limpiar el contenedor antes de renderizar (PayPal buttons no se limpian solos)
        paypalRef.current.innerHTML = "";

        window.paypal.Buttons({
            createOrder: async () => {
                const payload = await callbacksRef.current.getPayload();
                const { paypalOrderId } = await paymentService.createPayPalOrder(payload);
                return paypalOrderId;
            },
            onApprove: async (data) => {
                try {
                    const result = await paymentService.capturePayPalOrder(data.orderID);
                    callbacksRef.current.onSuccess?.(result);
                } catch (err) {
                    console.error("Error capturando el pago:", err);
                    callbacksRef.current.onError?.(err);
                }
            },
            onCancel: async (data) => {
                // El usuario cerró el popup sin pagar: cancelamos la orden
                // para que no quede colgada como PENDING y se libere el stock.
                try {
                    if (data?.orderID) await paymentService.cancelPayPalOrder(data.orderID);
                } catch (err) {
                    console.error("Error cancelando la orden de PayPal:", err);
                }
                callbacksRef.current.onCancelled?.();
            },
            onError: (err) => {
                console.error("Error en PayPal Button:", err);
                callbacksRef.current.onError?.(err);
            },
            style: {
                layout: 'vertical',
                color: 'blue',
                shape: 'rect',
                label: 'pay'
            }
        }).render(paypalRef.current);
    }, [scriptLoaded]);

    return (
        <div ref={paypalRef} className="w-full min-h-[150px]">
            {!scriptLoaded && (
                <div className="flex items-center justify-center p-4 bg-gray-100 dark:bg-gray-700 rounded animate-pulse">
                    <span className="text-sm text-gray-500">Cargando PayPal...</span>
                </div>
            )}
        </div>
    );
}
