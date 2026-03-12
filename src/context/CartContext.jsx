import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import cartService from '../services/cartService';

const CartContext = createContext(null);

export function CartProvider({ children }) {
    const { isAuthenticated } = useAuth();
    const [cart, setCart] = useState([]);

    useEffect(() => {
        if (isAuthenticated) {
            const localCart = JSON.parse(localStorage.getItem('cart') || '[]');
            if (localCart.length > 0) {
                Promise.all(localCart.map(item => 
                    cartService.addToCart({
                        variantId: item.variantId,
                        quantity: item.quantity
                    })
                )).then(() => {
                    localStorage.removeItem('cart');
                    loadDbCart();
                });
            } else {
                loadDbCart();
            }
        } else {
            setCart(JSON.parse(localStorage.getItem('cart') || '[]'));
        }
    }, [isAuthenticated]);

    useEffect(() => {
        const handleCartChange = () => {
            if (!isAuthenticated) {
                setCart(JSON.parse(localStorage.getItem('cart') || '[]'));
            }
        };
        window.addEventListener('cart_changed', handleCartChange);
        return () => window.removeEventListener('cart_changed', handleCartChange);
    }, [isAuthenticated]);

    const loadDbCart = async () => {
        try {
            const dbCart = await cartService.getCart();
            const formatted = dbCart.map(i => ({
                cartItemId: i.id,
                id: i.productId,
                variantId: i.variantId,
                name: i.name,
                price: i.price,
                image: i.image,
                slug: i.slug,
                quantity: i.quantity,
                variantDetails: i.variantDetails,
                stock: i.stock
            }));
            setCart(formatted);
        } catch (error) {
            console.error("Error cargando carrito", error);
        }
    };

    const addToCart = async (product, qty = 1) => {
        if (isAuthenticated) {
            await cartService.addToCart({ variantId: product.variantId, quantity: qty });
            await loadDbCart();
        } else {
            const newCart = [...cart];
            const exists = newCart.find(i => i.variantId === product.variantId);
            if (exists) {
                exists.quantity += qty;
            } else {
                newCart.push({ 
                    ...product, 
                    quantity: qty, 
                    image: product.images?.[0] || product.image 
                });
            }
            setCart(newCart);
            localStorage.setItem('cart', JSON.stringify(newCart));
        }
    };

    const updateQty = async (cartItem, delta) => {
        const stock = cartItem.stock ?? Infinity;
        const newQty = Math.min(stock, Math.max(1, cartItem.quantity + delta));
        if (newQty === cartItem.quantity) return; // ya en el límite, no hacer nada
        if (isAuthenticated) {
            await cartService.updateQuantity(cartItem.cartItemId, newQty);
            await loadDbCart();
        } else {
            const newCart = cart.map(i => i.variantId === cartItem.variantId ? { ...i, quantity: newQty } : i);
            setCart(newCart);
            localStorage.setItem('cart', JSON.stringify(newCart));
        }
    };

    const removeItem = async (cartItem) => {
        if (isAuthenticated) {
            await cartService.removeItem(cartItem.cartItemId);
            await loadDbCart();
        } else {
            const newCart = cart.filter(i => i.variantId !== cartItem.variantId);
            setCart(newCart);
            localStorage.setItem('cart', JSON.stringify(newCart));
        }
    };

    const clearCart = async () => {
        if (isAuthenticated) await cartService.clearCart();
        setCart([]);
        localStorage.removeItem('cart');
    };

    return (
        <CartContext.Provider value={{ cart, addToCart, updateQty, removeItem, clearCart, cartCount: cart.reduce((s, i) => s + i.quantity, 0) }}>
            {children}
        </CartContext.Provider>
    );
}

export const useCart = () => useContext(CartContext);
