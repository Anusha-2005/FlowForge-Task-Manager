import { apiRequest } from './api';

export const notificationService = {
  getNotifications: async () => {
    return apiRequest('/notifications');
  },

  markAsRead: async (notifId) => {
    return apiRequest(`/notifications/${notifId}/read`, {
      method: 'PATCH'
    });
  },

  markAllAsRead: async () => {
    return apiRequest('/notifications/read-all', {
      method: 'PATCH'
    });
  }
};

