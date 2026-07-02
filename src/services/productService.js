import api from './api';

const productService = {
    // ── Productos ──────────────────────────────────────────────
    getAllProducts: async (page = 0, pageSize = 12, search = '', tags = [], sort = '', minPrice = null, maxPrice = null, type = null) => {
        const params = { page, page_size: pageSize };
        if (search) params.search = search;
        if (tags && tags.length > 0) params.tags = tags.join(',');
        if (sort) params.sort = sort;
        if (minPrice != null) params.minPrice = minPrice;
        if (maxPrice != null) params.maxPrice = maxPrice;
        if (type != null) params.type = type;
        const { data } = await api.get('/products', { params });
        return data;
    },

    getProductBySlug: async (slug) => {
        const { data } = await api.get(`/article/${slug}`);
        return data;
    },

    getProductById: async (id) => {
        const { data } = await api.get(`/products/${id}`);
        return data;
    },

    getAllTags: async () => {
        const { data } = await api.get('/tags');
        return data;
    },

    // ── Favoritos ──────────────────────────────────────────────
    // Favoritos paginados del usuario autenticado — GET /user/favorites?page=0&page_size=8
    getFavorites: async (page = 0, pageSize = 8) => {
        const { data } = await api.get('/user/favorites', { params: { page, page_size: pageSize } });
        return data; // { content, totalPages, totalElements, number }
    },

    // Agregar favorito: { account: accountId, product: productId } — returns { idFa }
    addFavorite: async (accountId, productId) => {
        const { data } = await api.post('/user/favorite', {
            account: Number(accountId),
            product: Number(productId),
        });
        return data; // { idFa: number }
    },

    // Eliminar favorito por su PK (idFa)
    removeFavorite: async (favoritePk) => {
        return api.delete(`/user/delete/${favoritePk}`);
    },

    // ── Órdenes ────────────────────────────────────────────────
    getOrders: async (page = 0, pageSize = 10) => {
        const { data } = await api.get('/user/orders', { params: { page, page_size: pageSize } });
        return data;
    },

    // Detalle de una orden propia — 404 si no existe o no pertenece al usuario
    getOrderById: async (orderId) => {
        const { data } = await api.get(`/user/orders/${orderId}`);
        return data;
    },

    createOrder: async (payload) => {
        const { data } = await api.post('/user/order', payload);
        return data;
    },
};

export default productService;
