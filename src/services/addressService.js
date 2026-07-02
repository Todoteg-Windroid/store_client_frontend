import api from './api';

const addressService = {
    // Lista las direcciones del usuario autenticado (la predeterminada primero)
    getAddresses: async () => {
        const { data } = await api.get('/user/addresses');
        return data;
    },

    createAddress: async (payload) => {
        const { data } = await api.post('/user/addresses', payload);
        return data;
    },

    updateAddress: async (addressId, payload) => {
        const { data } = await api.put(`/user/addresses/${addressId}`, payload);
        return data;
    },

    deleteAddress: async (addressId) => {
        await api.delete(`/user/addresses/${addressId}`);
    },

    setDefaultAddress: async (addressId) => {
        const { data } = await api.patch(`/user/addresses/${addressId}/default`);
        return data;
    },
};

// Dirección en una sola línea legible (mismo formato que el backend)
export function formatAddress(addr) {
    if (!addr) return '';
    const parts = [addr.addressLine1];
    if (addr.addressLine2) parts.push(addr.addressLine2);
    if (addr.district) parts.push(addr.district);
    parts.push(addr.city);
    if (addr.state) parts.push(addr.state);
    let result = parts.filter(Boolean).join(', ');
    if (addr.postalCode) result += ` ${addr.postalCode}`;
    return `${result}, ${addr.country}`;
}

export default addressService;
