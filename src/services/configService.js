import api from './api';

/**
 * Configuración pública de la tienda (moneda, marca, formas de entrega).
 * La define el backend por despliegue, así que el frontend no la hardcodea.
 */
const configService = {
    getConfig: async () => {
        const { data } = await api.get('/config');
        return data;
    },
};

export default configService;
