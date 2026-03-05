import { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { jwtDecode } from 'jwt-decode';
import { getAccessToken, isTokenExpired } from '../services/api';
import { useAuth } from './AuthContext';

const ChatContext = createContext(null);

const CHAT_WS_URL = import.meta.env.VITE_CHAT_WS_URL || 'ws://localhost:8081/chat-socket';

const getEmailFromToken = () => {
    const token = getAccessToken();
    if (!token) return null;
    try {
        const decoded = jwtDecode(token);
        return decoded.sub || null;
    } catch { return null; }
};

export function ChatProvider({ children }) {
    const { isAuthenticated, user } = useAuth();
    const [connected, setConnected] = useState(false);
    const [contacts, setContacts] = useState([]);
    const [currentChat, setCurrentChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);

    const wsRef = useRef(null);
    const reconnectTimer = useRef(null);
    const currentChatRef = useRef(null);

    // Keep ref in sync for use inside WS callbacks
    useEffect(() => { currentChatRef.current = currentChat; }, [currentChat]);

    const handleMessage = useCallback((event) => {
        try {
            const data = JSON.parse(event.data);

            if (data.type && ['CHAT', 'JOIN_CHAT', 'LEAVE_CHAT'].includes(data.type)) {
                if (data.type === 'CHAT') {
                    setMessages(prev => {
                        const exists = prev.some(m => m.id && m.id === data.id);
                        if (exists) return prev.map(m => m.id === data.id ? data : m);
                        return [...prev, data];
                    });
                    if (!currentChatRef.current) {
                        setUnreadCount(prev => prev + 1);
                    }
                }
            } else if (data.name !== undefined || data.email !== undefined) {
                // User object from contacts stream
                setContacts(prev => {
                    const idx = prev.findIndex(c => c.email === data.email);
                    if (idx >= 0) {
                        const updated = [...prev];
                        updated[idx] = data;
                        return updated;
                    }
                    return [...prev, data];
                });
            }
        } catch (e) {
            console.warn('Chat: failed to parse message', e);
        }
    }, []);

    const connect = useCallback(() => {
        if (wsRef.current?.readyState === WebSocket.OPEN) return;

        const token = getAccessToken();
        if (!token || isTokenExpired(token)) return;

        const ws = new WebSocket(`${CHAT_WS_URL}?token=${token}`);
        wsRef.current = ws;

        ws.onopen = () => {
            setConnected(true);
            const displayName = user?.name || getEmailFromToken() || 'User';
            ws.send(JSON.stringify({
                type: 'JOIN',
                username: displayName
            }));
        };

        ws.onmessage = handleMessage;

        ws.onerror = () => ws.close();

        ws.onclose = () => {
            setConnected(false);
            wsRef.current = null;
        };
    }, [user, handleMessage]);

    const disconnect = useCallback(() => {
        clearTimeout(reconnectTimer.current);
        if (wsRef.current) {
            wsRef.current.onclose = null; // prevent reconnect
            wsRef.current.close();
            wsRef.current = null;
        }
        setConnected(false);
        setContacts([]);
        setCurrentChat(null);
        setMessages([]);
        setUnreadCount(0);
    }, []);

    // Connect/disconnect based on auth state
    useEffect(() => {
        if (isAuthenticated && user) {
            connect();
        } else {
            disconnect();
        }
        return () => disconnect();
    }, [isAuthenticated, user, connect, disconnect]);

    const joinChat = useCallback((recipientEmail) => {
        const ws = wsRef.current;
        if (!ws || ws.readyState !== WebSocket.OPEN) return;

        setCurrentChat(recipientEmail);
        setMessages([]);
        setUnreadCount(0);

        ws.send(JSON.stringify({
            type: 'JOIN_CHAT',
            sender: getEmailFromToken(),
            recipient: recipientEmail
        }));
    }, []);

    const leaveChat = useCallback(() => {
        const ws = wsRef.current;
        if (currentChatRef.current && ws?.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({
                type: 'LEAVE_CHAT',
                sender: getEmailFromToken(),
                recipient: currentChatRef.current
            }));
        }
        setCurrentChat(null);
        setMessages([]);
    }, []);

    const sendMessage = useCallback((content) => {
        const ws = wsRef.current;
        if (!ws || !currentChatRef.current || ws.readyState !== WebSocket.OPEN) return;

        ws.send(JSON.stringify({
            type: 'CHAT',
            sender: getEmailFromToken(),
            recipient: currentChatRef.current,
            content
        }));
    }, []);

    return (
        <ChatContext.Provider value={{
            connected, contacts, currentChat, messages, unreadCount,
            joinChat, leaveChat, sendMessage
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
