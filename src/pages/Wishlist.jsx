import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useConfig } from '../context/ConfigContext';
import productService from '../services/productService';
import AccountLayout from '../components/AccountLayout';
import Breadcrumb from '../components/Breadcrumb';

export default function Wishlist() {
    const navigate = useNavigate();
    const { isAuthenticated, loading: authLoading, removeFavoriteId } = useAuth();
    const { formatPrice } = useConfig();
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    const loadFavorites = useCallback(async (page = 0) => {
        setLoading(true);
        try {
            const data = await productService.getFavorites(page, 8);
            setFavorites(data.content || []);
            setTotalPages(data.totalPages ?? 1);
            setCurrentPage(data.number ?? page);
        } catch {
            setFavorites([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (authLoading) return;
        if (!isAuthenticated) { navigate('/login'); return; }
        loadFavorites(0);
    }, [isAuthenticated, authLoading, navigate, loadFavorites]);

    const handleRemove = async (idFa, productId) => {
        if (!idFa) return;
        try {
            await productService.removeFavorite(idFa);
            removeFavoriteId(productId);
            // Si era el último ítem de la página actual, retroceder
            const isLastOnPage = favorites.length === 1 && currentPage > 0;
            await loadFavorites(isLastOnPage ? currentPage - 1 : currentPage);
        } catch {
            alert('Error al eliminar de favoritos');
            loadFavorites(currentPage);
        }
    };

    // El backend de carrito requiere variantId y el DTO de favoritos no lo expone.
    // La solución correcta es navegar al detalle del producto donde el usuario
    // elige variante (si aplica) y agrega al carrito con toda la info necesaria.
    const handleAddToCart = (slug) => {
        navigate(`/product/${slug}`);
    };

    const breadcrumb = (
        <Breadcrumb items={[
            { label: 'Inicio', path: '/', icon: 'fa-solid fa-house text-primary' },
            { label: 'Mi Cuenta', path: '/account' },
            { label: 'Lista de Deseados' },
        ]} />
    );

    if (authLoading || loading) return (
        <AccountLayout breadcrumb={breadcrumb}>
            <div className="flex justify-center items-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        </AccountLayout>
    );

    return (
        <AccountLayout breadcrumb={breadcrumb}>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-6">
                    <i className="fa-regular fa-heart mr-2"></i>Mi Lista de Deseados
                </h2>
                {favorites.length === 0 ? (
                    <div className="py-12 text-center">
                        <i className="fa-regular fa-heart text-6xl text-gray-300 dark:text-gray-600 mb-4"></i>
                        <h3 className="text-xl text-gray-600 dark:text-gray-300">Tu lista de deseados está vacía</h3>
                        <p className="text-gray-400 dark:text-gray-500 mt-2">Explorá nuestros productos y agregá tus favoritos.</p>
                        <Link to="/shop" className="mt-6 inline-block px-8 py-3 bg-primary text-white rounded-lg hover:bg-primary-600 transition">
                            Explorar Productos
                        </Link>
                    </div>
                ) : (
                    <div className="overflow-hidden">
                        <div className="hidden md:grid grid-cols-12 gap-4 p-4 bg-primary-50 dark:bg-primary/20 font-medium text-primary rounded-lg mb-2">
                            <div className="col-span-5">Producto</div>
                            <div className="col-span-2 text-center">Precio</div>
                            <div className="col-span-3 text-center">Acciones</div>
                            <div className="col-span-2 text-center">Eliminar</div>
                        </div>
                        {favorites.map((fav) => (
                            <div key={fav.idFa || fav.id} className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 border-b border-gray-100 dark:border-gray-700 items-center hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                                <div className="md:col-span-5 flex items-center gap-4">
                                    <img
                                        src={fav.image || '/assets/images/products/product1.jpg'}
                                        alt={fav.name}
                                        className="w-16 h-16 rounded-lg object-cover"
                                        onError={(e) => { e.target.onerror = null; e.target.src = '/assets/images/products/product1.jpg'; }}
                                    />
                                    <div>
                                        <Link to={`/product/${fav.slug}`} className="text-primary font-medium hover:underline">
                                            {fav.name}
                                        </Link>
                                    </div>
                                </div>
                                <div className="md:col-span-2 text-center text-gray-700 dark:text-gray-300 font-semibold">
                                    {formatPrice(fav.price)}
                                </div>
                                <div className="md:col-span-3 text-center">
                                    <button
                                        onClick={() => handleAddToCart(fav.slug)}
                                        className="px-4 py-2 bg-primary text-white text-sm rounded-lg hover:bg-primary-600 transition"
                                    >
                                        <i className="fa-solid fa-cart-shopping mr-1"></i> Ver y agregar
                                    </button>
                                </div>
                                <div className="md:col-span-2 text-center">
                                    <button
                                        onClick={() => handleRemove(fav.idFa, fav.id)}
                                        className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-full transition"
                                    >
                                        <i className="fa-solid fa-trash text-lg"></i>
                                    </button>
                                </div>
                            </div>
                        ))}

                        {totalPages > 1 && (
                            <div className="flex justify-center items-center mt-6 gap-2">
                                <button
                                    onClick={() => loadFavorites(currentPage - 1)}
                                    disabled={currentPage === 0}
                                    className="px-4 py-2 text-sm bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-200 rounded hover:border-primary hover:text-primary transition disabled:opacity-40">
                                    <i className="fa-solid fa-chevron-left mr-1"></i> Anterior
                                </button>
                                <span className="px-4 py-2 text-sm text-gray-600 dark:text-gray-300">
                                    {currentPage + 1} / {totalPages}
                                </span>
                                <button
                                    onClick={() => loadFavorites(currentPage + 1)}
                                    disabled={currentPage >= totalPages - 1}
                                    className="px-4 py-2 text-sm bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-200 rounded hover:border-primary hover:text-primary transition disabled:opacity-40">
                                    Siguiente <i className="fa-solid fa-chevron-right ml-1"></i>
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </AccountLayout>
    );
}
