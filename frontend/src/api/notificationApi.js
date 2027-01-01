import apiClient, { unwrapData } from './client';

export const notificationApi = {
  async getNotifications(unreadOnly = false) {
    const res = await apiClient.get('/api/notifications', {
      params: unreadOnly ? { unreadOnly: true } : {},
    });
    return unwrapData(res) || { unreadCount: 0, notifications: [] };
  },

  async markAsRead(notificationId) {
    const res = await apiClient.patch(`/api/notifications/${notificationId}/read`);
    return res.data;
  },

  async markAllAsRead() {
    const res = await apiClient.patch('/api/notifications/read-all');
    return unwrapData(res) || { updatedCount: 0 };
  },
};
