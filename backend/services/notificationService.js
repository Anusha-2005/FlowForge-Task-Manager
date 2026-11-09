const notificationModel = require('../models/notificationModel');
const issueModel = require('../models/issueModel');
const AppError = require('../utils/AppError');

const notificationService = {
  getUserNotifications: async (userId) => {
    // Check for deadline reminders reliably
    try {
      const pendingIssues = await issueModel.findPendingWithDueDates(userId);
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      for (const issue of pendingIssues) {
        const due = new Date(issue.dueDate);
        const dueDateOnly = new Date(due.getFullYear(), due.getMonth(), due.getDate());
        const diffTime = dueDateOnly.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        let reminderMessage = null;
        if (diffDays < 0) {
          reminderMessage = `⚠️ Overdue: Task "${issue.title}" (${issue.projectKey}) is ${Math.abs(diffDays)} day(s) overdue!`;
        } else if (diffDays === 0) {
          reminderMessage = `⏰ Due Today: Task "${issue.title}" (${issue.projectKey}) is due today!`;
        }

        if (reminderMessage) {
          const alreadyExists = await notificationModel.existsForUserAndMessage(userId, reminderMessage);
          if (!alreadyExists) {
            const notifId = `remind_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
            await notificationModel.create({
              id: notifId,
              message: reminderMessage,
              userId
            });
          }
        }
      }
    } catch (reminderErr) {
      console.warn('Failed checking automatic deadline reminders:', reminderErr.message);
    }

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
