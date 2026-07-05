import api from './api';

/**
 * Flujo de pago server-side: el backend calcula el monto, crea la orden
 * y habla con PayPal. El navegador solo dispara los pasos.
 */
const paymentService = {
    // Paso 1: crea la orden local + la orden PayPal. Devuelve { paypalOrderId }
    createPayPalOrder: async ({ shopping, addressId }) => {
        const { data } = await api.post('/user/payments/paypal', { shopping, addressId });
        return data;
    },

    // Paso 2: captura el pago aprobado. Devuelve { orderId, status }
    capturePayPalOrder: async (paypalOrderId) => {
        const { data } = await api.post(`/user/payments/paypal/${paypalOrderId}/capture`);
        return data;
    },
};

export default paymentService;
