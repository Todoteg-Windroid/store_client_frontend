import { createContext, useContext, useState, useRef, useCallback } from 'react';
import { jwtDecode } from 'jwt-decode';
import { getAccessToken, isTokenExpired } from '../services/api';

const ChatContext = createContext(null);

const CHAT_WS_URL = import.meta.env.VITE_CHAT_WS_URL || 'ws://localhost:8081/chat-socket';

const getEmailFromToken = () => {
    const token = getAccessToken();
    if (!token) return null;
    try { return jwtDecode(token).sub || null; } catch { return null; }
};

export function ChatProvider({ children }) {
    const [connected, setConnected] = useState(false);
    const [chatOpen, setChatOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [productRef, setProductRef] = useState(null);
    const [productSent, setProductSent] = useState(false);

    const wsRef = useRef(null);
    const joinedRef = useRef(false);
    const chatOpenRef = useRef(false);

    const handleMessage = useCallback((event) => {
        try {
            const data = JSON.parse(event.data);
            if (data.type === 'CHAT') {
                setMessages(prev => {
                    const exists = prev.some(m => m.id && m.id === data.id);
                    if (exists) return prev.map(m => m.id === data.id ? data : m);
                    return [...prev, data];
                });
            }
        } catch (e) {
            console.warn('Chat: failed to parse message', e);
        }
    }, []);

    const connect = useCallback((displayName) => {
        return new Promise((resolve, reject) => {
            if (wsRef.current?.readyState === WebSocket.OPEN) {
                resolve();
                return;
            }

            const token = getAccessToken();
            if (!token || isTokenExpired(token)) {
                reject(new Error('No valid token'));
                return;
            }

            const ws = new WebSocket(`${CHAT_WS_URL}?token=${token}`);
            wsRef.current = ws;

            ws.onopen = () => {
                setConnected(true);
                ws.send(JSON.stringify({
                    type: 'JOIN',
                    username: displayName || 'Cliente'
                }));
                joinedRef.current = true;
                resolve();
            };

            ws.onmessage = handleMessage;
            ws.onerror = () => { ws.close(); reject(new Error('WS error')); };
            ws.onclose = () => {
                setConnected(false);
                wsRef.current = null;
                joinedRef.current = false;
                // If chat was open, keep it open so user sees disconnect state
            };
        });
    }, [handleMessage]);

    const disconnect = useCallback(() => {
        const ws = wsRef.current;
        if (ws) {
            if (joinedRef.current) {
                ws.send(JSON.stringify({ type: 'LEAVE', sender: getEmailFromToken() }));
            }
            ws.onclose = null;
            ws.close();
            wsRef.current = null;
        }
        setConnected(false);
        setChatOpen(false);
        setMessages([]);
        setProductRef(null);
        setProductSent(false);
        joinedRef.current = false;
        chatOpenRef.current = false;
    }, []);

    const joinChat = useCallback(() => {
        const ws = wsRef.current;
        if (!ws || ws.readyState !== WebSocket.OPEN) return;

        setMessages([]);
        chatOpenRef.current = true;

        ws.send(JSON.stringify({
            type: 'JOIN_CHAT',
            sender: getEmailFromToken(),
            recipient: 'admin' // backend forces actual admin email
        }));
    }, []);

    const leaveChat = useCallback(() => {
        const ws = wsRef.current;
        if (ws?.readyState === WebSocket.OPEN && chatOpenRef.current) {
            ws.send(JSON.stringify({
                type: 'LEAVE_CHAT',
                sender: getEmailFromToken(),
                recipient: 'admin'
            }));
        }
        chatOpenRef.current = false;
        setChatOpen(false);
        setMessages([]);
        setProductRef(null);
        setProductSent(false);
    }, []);

    const sendMessage = useCallback((content) => {
        const ws = wsRef.current;
        if (!ws || ws.readyState !== WebSocket.OPEN) return;

        const payload = {
            type: 'CHAT',
            sender: getEmailFromToken(),
            recipient: 'admin',
            content
        };

        // Attach product data to first message only
        if (productRef && !productSent) {
            payload.productName = productRef.title;
            payload.productImage = productRef.image;
            payload.productPrice = productRef.price;
            payload.productSlug = productRef.slug;
            payload.variantDetails = productRef.variantDetails || '';
            setProductSent(true);
        }

        ws.send(JSON.stringify(payload));
    }, [productRef, productSent]);

    // High-level: open chat from product page
    const openProductChat = useCallback(async (product, displayName) => {
        setProductRef(product);
        setProductSent(false);
        try {
            await connect(displayName);
            // Wait for server to save user from JOIN before sending JOIN_CHAT
            await new Promise(r => setTimeout(r, 600));
            joinChat();
            setChatOpen(true);
        } catch (e) {
            console.error('Failed to open chat:', e);
        }
    }, [connect, joinChat]);

    const closeChat = useCallback(() => {
        leaveChat();
        disconnect();
    }, [leaveChat, disconnect]);

    return (
        <ChatContext.Provider value={{
            connected, chatOpen, messages, productRef, productSent,
            openProductChat, closeChat, sendMessage, getEmailFromToken
        }}>
            {children}
        </ChatContext.Provider>
    );
}

export function useChat() {
    const ctx = useContext(ChatContext);
    if (!ctx) throw new Error('useChat must be used within ChatProvider');
    return ctx;
}
