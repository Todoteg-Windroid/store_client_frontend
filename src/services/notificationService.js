import api, { getAccessToken } from './api';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/API/V1.0';

const notificationService = {
    getStreamUrl: () => {
        const token = getAccessToken();
        return `${BASE_URL}/user/notifications/stream?token=${token ?? ''}`;
    },

    getNotifications: (page = 0, size = 20) =>
        api.get(`/user/notifications?page=${page}&size=${size}`),

    getUnreadCount: () =>
        api.get('/user/notifications/unread-count'),

    markAsRead: (id) =>
        api.patch(`/user/notifications/${id}/read`),

    markAllAsRead: () =>
        api.patch('/user/notifications/read-all'),

    deleteNotification: (id) =>
        api.delete(`/user/notifications/${id}`),
};

export default notificationService;
