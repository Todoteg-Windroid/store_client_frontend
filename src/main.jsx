import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ChatProvider } from './context/ChatContext';
import { ThemeProvider } from './context/ThemeContext';
import { NotificationProvider } from './context/NotificationContext';
import { ConfigProvider } from './context/ConfigContext';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <ConfigProvider>
            <ThemeProvider>
                <AuthProvider>
                    <NotificationProvider>
                        <CartProvider>
                            <ChatProvider>
                                <App />
                            </ChatProvider>
                        </CartProvider>
                    </NotificationProvider>
                </AuthProvider>
            </ThemeProvider>
        </ConfigProvider>
    </StrictMode>
);
