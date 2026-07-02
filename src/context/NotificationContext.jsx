import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import notificationService from '../services/notificationService';
import { useAuth } from './AuthContext';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
    const { isAuthenticated } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [nextCursor, setNextCursor] = useState(null);
    const [hasMore, setHasMore] = useState(false);
    const [sseKey, setSseKey] = useState(0);
    const eventSourceRef = useRef(null);
    const reconnectTimer = useRef(null);

    // ── SSE connection ──────────────────────────────────────────
    useEffect(() => {
        if (!isAuthenticated) {
            setNotifications([]);
            setUnreadCount(0);
            return;
        }

        const url = notificationService.getStreamUrl();
        const es = new EventSource(url);
        eventSourceRef.current = es;

        es.addEventListener('notification', (e) => {
            const notif = JSON.parse(e.data);
            setNotifications(prev => [notif, ...prev]);
            setUnreadCount(prev => prev + 1);
        });

        es.onerror = () => {
            es.close();
            eventSourceRef.current = null;
            reconnectTimer.current = setTimeout(() => setSseKey(k => k + 1), 5000);
        };

        notificationService.getUnreadCount()
            .then(res => setUnreadCount(res.data.count))
            .catch(() => {});

        return () => {
            es.close();
            eventSourceRef.current = null;
            if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
        };
    }, [isAuthenticated, sseKey]);

    // ── Load page (cursor-based) ───────────────────────────────
    const loadNotifications = useCallback((cursor = null, reset = false) => {
        if (!isAuthenticated) return;
        setLoading(true);
        notificationService.getNotifications(cursor, 10)
            .then(res => {
                const data = res.data;
                setNotifications(prev => reset ? data.items : [...prev, ...data.items]);
                setHasMore(data.hasMore);
                setNextCursor(data.nextCursor);
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, [isAuthenticated]);

    // ── Actions ────────────────────────────────────────────────
    const markAsRead = useCallback((id) => {
        notificationService.markAsRead(id).catch(() => {});
        setNotifications(prev =>
            prev.map(n => {
                if (n.id === id && !n.read) {
                    setUnreadCount(c => Math.max(0, c - 1));
                    return { ...n, read: true };
                }
                return n;
            })
        );
    }, []);

    const markAllAsRead = useCallback(() => {
        notificationService.markAllAsRead().catch(() => {});
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        setUnreadCount(0);
    }, []);

    const deleteNotification = useCallback((id) => {
        notificationService.deleteNotification(id).catch(() => {});
        setNotifications(prev => {
            const target = prev.find(n => n.id === id);
            if (target && !target.read) setUnreadCount(c => Math.max(0, c - 1));
            return prev.filter(n => n.id !== id);
        });
    }, []);

    const loadMore = useCallback(() => loadNotifications(nextCursor), [loadNotifications, nextCursor]);

    return (
        <NotificationContext.Provider value={{
            notifications, unreadCount, loading, hasMore,
            loadNotifications, loadMore, markAsRead, markAllAsRead, deleteNotification,
        }}>
            {children}
        </NotificationContext.Provider>
    );
}

export const useNotifications = () => {
    const ctx = useContext(NotificationContext);
    if (!ctx) throw new Error('useNotifications debe usarse dentro de NotificationProvider');
    return ctx;
};
