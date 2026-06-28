import api from './api';

const collectionService = {
    getAllCollections: async () => {
        const { data } = await api.get('/collections');
        return data;
    },

    getCollectionBySlug: async (slug) => {
        const { data } = await api.get(`/collections/${slug}`);
        return data;
    },
};

export default collectionService;
