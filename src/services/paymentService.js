import api from './api';

/**
 * Flujo de pago server-side: el backend calcula el monto, crea la orden
 * y habla con PayPal. El navegador solo dispara los pasos.
 */
const paymentService = {
    // Paso 1: crea la orden local + la orden PayPal. Devuelve { paypalOrderId }
    // Reenvía el payload COMPLETO (shopping, addressId, deliveryMethod) sin
    // desarmarlo, para no perder campos cuando el checkout agregue más.
    createPayPalOrder: async (payload) => {
        const { data } = await api.post('/user/payments/paypal', payload);
        return data;
    },

    // Paso 2: captura el pago aprobado. Devuelve { orderId, status }
    capturePayPalOrder: async (paypalOrderId) => {
        const { data } = await api.post(`/user/payments/paypal/${paypalOrderId}/capture`);
        return data;
    },

    // El cliente cerró el popup sin pagar: cancela la orden y libera el stock.
    cancelPayPalOrder: async (paypalOrderId) => {
        await api.post(`/user/payments/paypal/${paypalOrderId}/cancel`);
    },
};

export default paymentService;
