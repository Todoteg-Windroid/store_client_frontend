import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';

const TYPE_ICONS = {
    ORDER_CREATED: 'fa-solid fa-bag-shopping',
    ORDER_STATUS_CHANGED: 'fa-solid fa-truck',
    LOW_STOCK: 'fa-solid fa-triangle-exclamation',
    OUT_OF_STOCK: 'fa-solid fa-circle-xmark',
};

const TYPE_COLORS = {
    ORDER_CREATED: 'text-blue-500',
    ORDER_STATUS_CHANGED: 'text-indigo-500',
    LOW_STOCK: 'text-yellow-500',
    OUT_OF_STOCK: 'text-red-500',
};

function timeAgo(dateStr) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'ahora';
    if (m < 60) return `hace ${m} min`;
    const h = Math.floor(m / 60);
    if (h < 24) return `hace ${h}h`;
    return `hace ${Math.floor(h / 24)}d`;
}

export default function NotificationBell() {
    const { isAuthenticated } = useAuth();
    const {
        notifications, unreadCount, loading, hasMore,
        loadNotifications, loadMore, markAsRead, markAllAsRead, deleteNotification,
    } = useNotifications();
    const [open, setOpen] = useState(false);
    const panelRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        const handler = (e) => {
            if (panelRef.current && !panelRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        if (open) document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, [open]);

    if (!isAuthenticated) return null;

    const handleOpen = () => {
        if (!open) loadNotifications(null, true);
        setOpen(prev => !prev);
    };

    const handleClickNotification = (notif) => {
        markAsRead(notif.id);
        if (notif.relatedEntityType === 'ORDER' && notif.relatedEntityId) {
            navigate(`/orders/${notif.relatedEntityId}`);
            setOpen(false);
        }
    };

    return (
        <div className="relative" ref={panelRef}>
            {/* Bell — mismas clases que los otros íconos del header */}
            <button
                onClick={handleOpen}
                className="p-0 bg-transparent border-none block text-center text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary transition cursor-pointer"
                aria-label="Notificaciones"
            >
                <div className="text-xl relative inline-block">
                    <i className="fa-solid fa-bell"></i>
                    {unreadCount > 0 && (
                        <span className="absolute -top-2 -right-3 bg-red-500 text-white text-[10px] font-bold w-[18px] h-[18px] rounded-full flex items-center justify-center leading-none">
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                    )}
                </div>
                <div className="text-xs leading-3 mt-0.5">Alertas</div>
            </button>

            {/* Panel */}
            {open && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-100 dark:border-gray-700 z-50 flex flex-col overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-100 dark:border-gray-700">
                        <span className="text-sm font-semibold text-gray-800 dark:text-gray-100">Notificaciones</span>
                        {unreadCount > 0 && (
                            <button
                                onClick={markAllAsRead}
                                className="text-xs text-primary hover:underline bg-transparent border-none cursor-pointer"
                            >
                                Marcar todas
                            </button>
                        )}
                    </div>

                    <div className="max-h-96 overflow-y-auto [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent dark:[&::-webkit-scrollbar-track]:bg-white/5 [&::-webkit-scrollbar-thumb]:bg-primary/40 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:hover:bg-primary/70">
                        {notifications.length === 0 && !loading ? (
                            <div className="flex flex-col items-center justify-center py-10 text-gray-400 dark:text-gray-500">
                                <i className="fa-solid fa-bell text-3xl mb-2 opacity-30"></i>
                                <p className="text-sm">Sin notificaciones</p>
                            </div>
                        ) : (
                            <ul className="divide-y divide-gray-100 dark:divide-gray-700">
                                {notifications.map(notif => (
                                    <li
                                        key={notif.id}
                                        onClick={() => handleClickNotification(notif)}
                                        className={`flex items-start gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition group ${!notif.read ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}`}
                                    >
                                        <div className={`mt-0.5 text-base flex-shrink-0 ${TYPE_COLORS[notif.type] ?? 'text-gray-400'}`}>
                                            <i className={TYPE_ICONS[notif.type] ?? 'fa-solid fa-bell'}></i>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className={`text-sm truncate ${!notif.read ? 'font-semibold text-gray-900 dark:text-gray-100' : 'text-gray-700 dark:text-gray-300'}`}>
                                                {notif.title}
                                            </p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 leading-snug">
                                                {notif.message}
                                            </p>
                                            <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1">
                                                {timeAgo(notif.createdAt)}
                                            </p>
                                        </div>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); deleteNotification(notif.id); }}
                                            className="opacity-0 group-hover:opacity-100 transition text-gray-300 dark:text-gray-600 hover:text-red-400 p-0 bg-transparent border-none cursor-pointer flex-shrink-0"
                                        >
                                            <i className="fa-solid fa-xmark text-xs"></i>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}

                        {loading && (
                            <div className="flex justify-center py-3">
                                <i className="fa-solid fa-spinner animate-spin text-gray-400"></i>
                            </div>
                        )}

                        {hasMore && !loading && (
                            <div className="text-center py-2">
                                <button
                                    onClick={loadMore}
                                    className="text-xs text-primary hover:underline bg-transparent border-none cursor-pointer"
                                >
                                    Ver más
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
