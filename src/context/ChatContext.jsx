import { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import { getAccessToken, isTokenExpired } from '../services/api';
import { useAuth } from './AuthContext';

const ChatContext = createContext(null);

const CHAT_WS_URL = import.meta.env.VITE_CHAT_WS_URL || 'ws://localhost:8081/chat-socket';

const getEmailFromToken = () => {
    const token = getAccessToken();
    if (!token) return null;
    try { return jwtDecode(token).sub || null; } catch { return null; }
};

export function ChatProvider({ children }) {
    const { isAuthenticated, user } = useAuth();

    const [connected, setConnected] = useState(false);
    const [chatOpen, setChatOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [productRef, setProductRef] = useState(null);
    const [productSent, setProductSent] = useState(false);
    const [hasContacted, setHasContacted] = useState(
        () => localStorage.getItem('chat_has_contacted') === 'true'
    );

    const wsRef = useRef(null);
    const joinedRef = useRef(false);
    const chatJoinedRef = useRef(false);
    const reconnectTimer = useRef(null);
    const displayNameRef = useRef('Cliente');
    const pendingActionRef = useRef(null);

    useEffect(() => {
        if (user?.name) displayNameRef.current = user.name;
    }, [user?.name]);

    // Stable WS connect function (uses refs only, no state deps)
    const connectWs = useCallback(() => {
        if (wsRef.current?.readyState === WebSocket.OPEN ||
            wsRef.current?.readyState === WebSocket.CONNECTING) return;

        const token = getAccessToken();
        if (!token || isTokenExpired(token)) return;

        const ws = new WebSocket(`${CHAT_WS_URL}?token=${token}`);
        wsRef.current = ws;

        ws.onopen = () => {
            setConnected(true);
            ws.send(JSON.stringify({ type: 'JOIN', username: displayNameRef.current }));
            joinedRef.current = true;
            // Execute pending action (e.g. joinChat queued before WS was ready)
            if (pendingActionRef.current) {
                const action = pendingActionRef.current;
                pendingActionRef.current = null;
                setTimeout(action, 300);
            }
        };

        ws.onmessage = (event) => {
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
        };

        ws.onerror = () => ws.close();
        ws.onclose = () => {
            setConnected(false);
            wsRef.current = null;
            joinedRef.current = false;
            chatJoinedRef.current = false;
            // Auto-reconnect if still authenticated
            if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
            reconnectTimer.current = setTimeout(() => {
                const t = getAccessToken();
                if (t && !isTokenExpired(t)) connectWs();
            }, 3000);
        };
    }, []);

    // Connect eagerly when authenticated
    useEffect(() => {
        if (!isAuthenticated || !user) return;
        displayNameRef.current = user.name || 'Cliente';
        connectWs();

        return () => {
            if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
            reconnectTimer.current = null;
            const ws = wsRef.current;
            if (ws) {
                ws.onclose = null;
                if (joinedRef.current) {
                    try { ws.send(JSON.stringify({ type: 'LEAVE', sender: getEmailFromToken() })); } catch {}
                }
                ws.close();
                wsRef.current = null;
            }
            setConnected(false);
            joinedRef.current = false;
            chatJoinedRef.current = false;
        };
    }, [isAuthenticated, user?.id, connectWs]);

    const joinChat = useCallback(() => {
        const ws = wsRef.current;
        if (!ws || ws.readyState !== WebSocket.OPEN) return;

        setMessages([]);
        chatJoinedRef.current = true;
        ws.send(JSON.stringify({
            type: 'JOIN_CHAT',
            sender: getEmailFromToken(),
            recipient: 'admin'
        }));
    }, []);

    const leaveChat = useCallback(() => {
        const ws = wsRef.current;
        if (ws?.readyState === WebSocket.OPEN && chatJoinedRef.current) {
            ws.send(JSON.stringify({
                type: 'LEAVE_CHAT',
                sender: getEmailFromToken(),
                recipient: 'admin'
            }));
        }
        chatJoinedRef.current = false;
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

        if (productRef && !productSent) {
            payload.productName = productRef.title;
            payload.productImage = productRef.image;
            payload.productPrice = productRef.price;
            payload.productSlug = productRef.slug;
            payload.variantDetails = productRef.variantDetails || '';
            setProductSent(true);
        }

        ws.send(JSON.stringify(payload));

        if (!hasContacted) {
            setHasContacted(true);
            localStorage.setItem('chat_has_contacted', 'true');
        }
    }, [productRef, productSent, hasContacted]);

    // Open chat from product page (instant — WS already connected)
    const openProductChat = useCallback((product) => {
        setProductRef(product);
        setProductSent(false);
        setChatOpen(true);
        if (wsRef.current?.readyState === WebSocket.OPEN && joinedRef.current) {
            joinChat();
        } else {
            pendingActionRef.current = joinChat;
        }
    }, [joinChat]);

    // Open chat from widget (no product reference)
    const openChat = useCallback(() => {
        setProductRef(null);
        setProductSent(false);
        setChatOpen(true);
        if (wsRef.current?.readyState === WebSocket.OPEN && joinedRef.current) {
            joinChat();
        } else {
            pendingActionRef.current = joinChat;
        }
    }, [joinChat]);

    const closeChat = useCallback(() => {
        leaveChat();
    }, [leaveChat]);

    return (
        <ChatContext.Provider value={{
            connected, chatOpen, messages, productRef, productSent, hasContacted,
            openProductChat, openChat, closeChat, sendMessage, getEmailFromToken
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
