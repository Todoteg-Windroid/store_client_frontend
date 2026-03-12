import api from './api';

const bannerService = {
    getAllBanners: async () => {
        const { data } = await api.get('/banners');
        return data;
    },
};

export default bannerService;
