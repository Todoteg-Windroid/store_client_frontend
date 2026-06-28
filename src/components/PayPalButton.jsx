import { useEffect, useRef, useState } from 'react';

const PAYPAL_CLIENT_ID = import.meta.env.VITE_PAYPAL_CLIENT_ID;
const CONVERSION_RATE = parseFloat(import.meta.env.VITE_PAYPAL_CONVERSION_RATE || '4200');

export default function PayPalButton({ amount, onSuccess, onError, description = "Compra en Kiogloss" }) {
    const paypalRef = useRef();
    const [scriptLoaded, setScriptLoaded] = useState(false);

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
            createOrder: (data, actions) => {
                const usdAmount = (amount / CONVERSION_RATE).toFixed(2);
                console.log(`Convirtiendo COP ${amount} a USD ${usdAmount} (Tasa: ${CONVERSION_RATE})`);
                
                return actions.order.create({
                    purchase_units: [
                        {
                            description: description,
                            amount: {
                                currency_code: "USD",
                                value: usdAmount
                            }
                        }
                    ],
                    application_context: {
                        brand_name: "Kiogloss Ecommerce",
                        shipping_preference: "NO_SHIPPING"
                    }
                });
            },
            onApprove: async (data, actions) => {
                try {
                    const order = await actions.order.capture();
                    console.log("Pago capturado con éxito:", order);
                    if (onSuccess) onSuccess(order);
                } catch (err) {
                    console.error("Error capturando el pago:", err);
                    if (onError) onError(err);
                }
            },
            onError: (err) => {
                console.error("Error en PayPal Button:", err);
                if (onError) onError(err);
            },
            style: {
                layout: 'vertical',
                color: 'blue',
                shape: 'rect',
                label: 'pay'
            }
        }).render(paypalRef.current);
    }, [scriptLoaded, amount, onSuccess, onError, description]);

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
