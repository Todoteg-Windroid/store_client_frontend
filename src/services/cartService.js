import api from './api';

export default {
    getCart: async () => (await api.get('/user/cart')).data,
    addToCart: async (payload) => await api.post('/user/cart', payload),
    updateQuantity: async (id, quantity) => await api.put(`/user/cart/${id}?quantity=${quantity}`),
    removeItem: async (id) => await api.delete(`/user/cart/${id}`),
    clearCart: async () => await api.delete('/user/cart')
};
