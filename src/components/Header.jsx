import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useConfig } from '../context/ConfigContext';
import { useTheme } from '../context/ThemeContext';
import NotificationBell from './NotificationBell';

export default function Header() {
    const [searchQuery, setSearchQuery] = useState('');
    const navigate = useNavigate();
    const { isAuthenticated, logout } = useAuth();
    const { cart, cartCount, removeItem } = useCart();
    const { formatPrice } = useConfig();
    const { dark, toggle: toggleTheme } = useTheme();
    const [cartOpen, setCartOpen] = useState(false);

    const cartTotal = cart.reduce((s, i) => s + (i.price * i.quantity), 0);

    const handleSearch = (e) => {
        e.preventDefault();
        navigate(searchQuery.trim() ? `/shop?search=${encodeURIComponent(searchQuery.trim())}` : '/shop');
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <>
            <header className="py-3 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <div className="container flex items-center justify-between gap-4">
                    <Link to="/" className="flex-shrink-0">
                        <img
                            src={dark ? '/assets/images/logo-dark.svg' : '/assets/images/logo.svg'}
                            alt="Logo"
                            className="h-6"
                        />
                    </Link>

                    <div className="w-full max-w-xl relative flex">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                            <i className="fa-solid fa-magnifying-glass"></i>
                        </span>
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch(e)}
                            className="hidden md:flex w-full border border-gray-200 dark:border-gray-600 border-r-0 pl-11 py-2.5 pr-3 rounded-l-md text-sm text-gray-800 dark:text-gray-100 bg-white dark:bg-gray-700 focus:outline-none focus:border-primary"
                            placeholder="Buscar productos..."
                        />
                        <button
                            onClick={handleSearch}
                            className="bg-primary text-white px-6 py-2.5 rounded-r-md md:flex items-center cursor-pointer text-sm font-medium hover:bg-primary-600 transition">
                            Buscar
                        </button>
                    </div>

                    <div className="flex items-center space-x-4">
                        {/* Dark mode toggle */}
                        <button
                            onClick={toggleTheme}
                            title={dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
                            className="relative w-10 h-10 flex items-center justify-center rounded-full text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                            aria-label="Toggle dark mode"
                        >
                            <span
                                key={dark ? 'moon' : 'sun'}
                                style={{ animation: 'themeFadeIn 0.25s ease both' }}
                                className="text-xl"
                            >
                                <i className={dark ? 'fa-solid fa-sun' : 'fa-solid fa-moon'}></i>
                            </span>
                            <style>{`
                                @keyframes themeFadeIn {
                                    from { opacity: 0; transform: rotate(-30deg) scale(0.7); }
                                    to   { opacity: 1; transform: rotate(0deg) scale(1); }
                                }
                            `}</style>
                        </button>

                        {isAuthenticated && (
                            <Link to="/wishlist" className="text-center text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary transition relative">
                                <div className="text-xl"><i className="fa-regular fa-heart"></i></div>
                                <div className="text-xs leading-3 mt-0.5">Deseados</div>
                            </Link>
                        )}

                        <div
                            className="relative"
                            onMouseEnter={() => setCartOpen(true)}
                            onMouseLeave={() => setCartOpen(false)}>
                            <Link to="/cart" className="text-center text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary transition block">
                                <div className="text-xl relative inline-block">
                                    <i className="fa-solid fa-bag-shopping"></i>
                                    {cartCount > 0 && (
                                        <span className="absolute -top-2 -right-3 bg-primary text-white text-[10px] font-bold w-[18px] h-[18px] rounded-full flex items-center justify-center leading-none">
                                            {cartCount > 9 ? '9+' : cartCount}
                                        </span>
                                    )}
                                </div>
                                <div className="text-xs leading-3 mt-0.5">Carrito</div>
                            </Link>

                            {cartOpen && (
                                <div className="absolute right-0 top-full mt-1 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-100 dark:border-gray-700 z-50 overflow-hidden">
                                    {cart.length === 0 ? (
                                        <div className="p-6 text-center text-gray-400 dark:text-gray-500">
                                            <i className="fa-solid fa-cart-shopping text-3xl mb-2"></i>
                                            <p className="text-sm">Tu carrito está vacío</p>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="max-h-64 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-700">
                                                {cart.slice(0, 5).map(item => (
                                                    <div key={item.id} className="flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition">
                                                        <img
                                                            src={item.image || '/assets/images/products/product1.jpg'}
                                                            alt={item.name}
                                                            className="w-12 h-12 rounded object-cover flex-shrink-0"
                                                            onError={(e) => { e.target.onerror = null; e.target.src = '/assets/images/products/product1.jpg'; }}
                                                        />
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-sm text-gray-800 dark:text-gray-100 font-medium truncate">{item.name}</p>
                                                            <p className="text-xs text-gray-500 dark:text-gray-400">{item.quantity} × {formatPrice(item.price)}</p>
                                                        </div>
                                                        <button
                                                            onClick={(e) => { e.preventDefault(); removeItem(item); }}
                                                            className="text-gray-300 dark:text-gray-600 hover:text-danger transition p-1 flex-shrink-0">
                                                            <i className="fa-solid fa-xmark"></i>
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                            {cart.length > 5 && (
                                                <p className="text-center text-xs text-gray-400 dark:text-gray-500 py-1">y {cart.length - 5} más...</p>
                                            )}
                                            <div className="border-t border-gray-100 dark:border-gray-700 p-3">
                                                <div className="flex justify-between mb-3">
                                                    <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">Total</span>
                                                    <span className="text-sm font-bold text-gray-800 dark:text-gray-100">{formatPrice(cartTotal)}</span>
                                                </div>
                                                <Link
                                                    to="/cart"
                                                    onClick={() => setCartOpen(false)}
                                                    className="block w-full text-center py-2 bg-primary text-white rounded-md hover:bg-primary-600 transition text-sm font-medium">
                                                    Ver Carrito
                                                </Link>
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>

                        <NotificationBell />

                        {isAuthenticated ? (
                            <Link to="/account" className="text-center text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary transition">
                                <div className="text-xl"><i className="fa-regular fa-user"></i></div>
                                <div className="text-xs leading-3 mt-0.5">Cuenta</div>
                            </Link>
                        ) : (
                            <Link to="/login" className="text-center text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary transition">
                                <div className="text-xl"><i className="fa-solid fa-right-to-bracket"></i></div>
                                <div className="text-xs leading-3 mt-0.5">Ingresar</div>
                            </Link>
                        )}
                    </div>
                </div>
            </header>

            <nav className="bg-primary dark:bg-gray-900 dark:border-b dark:border-gray-700">
                <div className="container">
                    <div className="flex items-center justify-between py-2.5 text-sm">
                        <div className="flex items-center space-x-6 capitalize">
                            <Link to="/" className="text-white/80 hover:text-white transition font-medium">Inicio</Link>
                            <Link to="/shop" className="text-white/80 hover:text-white transition font-medium">Productos</Link>
                            <Link to="/about" className="text-white/80 hover:text-white transition font-medium">Sobre Nosotros</Link>
                            <Link to="/contact" className="text-white/80 hover:text-white transition font-medium">Contáctanos</Link>
                        </div>
                        {isAuthenticated ? (
                            <button
                                onClick={handleLogout}
                                className="text-white/80 hover:text-white transition font-medium cursor-pointer">
                                Cerrar Sesión
                            </button>
                        ) : (
                            <Link to="/login" className="text-white/80 hover:text-white transition font-medium">
                                Iniciar Sesión
                            </Link>
                        )}
                    </div>
                </div>
            </nav>
        </>
    );
}
