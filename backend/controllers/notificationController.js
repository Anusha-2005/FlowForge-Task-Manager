const notificationService = require('../services/notificationService');
const asyncHandler = require('../utils/asyncHandler');

const notificationController = {
  getNotifications: asyncHandler(async (req, res) => {
    const notifications = await notificationService.getUserNotifications(req.user.id);
    res.status(200).json(notifications);
  }),

  markAsRead: asyncHandler(async (req, res) => {
    const { id } = req.params;
    const result = await notificationService.markAsRead(id, req.user.id);
    res.status(200).json(result);
  }),

  markAllAsRead: asyncHandler(async (req, res) => {
    const result = await notificationService.markAllAsRead(req.user.id);
    res.status(200).json(result);
  })
};

module.exports = notificationController;

