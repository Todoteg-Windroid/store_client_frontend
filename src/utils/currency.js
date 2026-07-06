/**
 * Formatea un monto según la moneda base de la tienda (viene de /config).
 * COP: sin decimales, separador de miles ("COP 300.000").
 * USD: dos decimales con símbolo ("$300.00").
 */
export function formatPrice(amount, currency = 'COP') {
    const n = Number(amount) || 0;
    if (currency === 'USD') {
        return `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    // COP (por defecto) y otras monedas sin decimales
    return `${currency} ${n.toLocaleString('es-CO')}`;
}
