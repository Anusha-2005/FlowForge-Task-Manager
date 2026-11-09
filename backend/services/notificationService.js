const notificationModel = require('../models/notificationModel');
const AppError = require('../utils/AppError');

const notificationService = {
  getUserNotifications: async (userId) => {
    return notificationModel.findByUser(userId);
  },

  markAsRead: async (notifId, userId) => {
    const updated = await notificationModel.markAsRead(notifId, userId);
    if (!updated) {
      throw new AppError('Notification not found or access denied.', 404);
    }
    return { message: 'Notification marked as read' };
  },

  markAllAsRead: async (userId) => {
    await notificationModel.markAllAsRead(userId);
    return { message: 'All notifications marked as read' };
  }
};

module.exports = notificationService;

