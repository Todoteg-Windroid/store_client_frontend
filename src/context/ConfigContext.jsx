import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import configService from '../services/configService';
import { formatPrice } from '../utils/currency';

const ConfigContext = createContext(null);

/**
 * Configuración pública de la tienda cargada una vez desde /config:
 * moneda base, marca y formas de entrega. Expone un formateador de precios
 * ligado a la moneda, para que ningún componente hardcodee "COP".
 */
export function ConfigProvider({ children }) {
    const [currency, setCurrency] = useState('COP');
    const [brandName, setBrandName] = useState('');
    const [deliveryMethods, setDeliveryMethods] = useState([]);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        configService.getConfig()
            .then(cfg => {
                if (cfg.currency) setCurrency(cfg.currency);
                if (cfg.brandName) setBrandName(cfg.brandName);
                if (cfg.deliveryMethods) setDeliveryMethods(cfg.deliveryMethods);
            })
            .catch(() => { /* se usan los valores por defecto */ })
            .finally(() => setLoaded(true));
    }, []);

    // Formateador ligado a la moneda actual de la tienda
    const format = useCallback((amount) => formatPrice(amount, currency), [currency]);

    return (
        <ConfigContext.Provider value={{ currency, brandName, deliveryMethods, loaded, formatPrice: format }}>
            {children}
        </ConfigContext.Provider>
    );
}

export const useConfig = () => useContext(ConfigContext);
