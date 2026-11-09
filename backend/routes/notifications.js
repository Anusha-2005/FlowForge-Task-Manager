const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { authenticate } = require('../middleware/auth');
const { validateParams } = require('../middleware/validate');

// All notification routes require authentication
router.use(authenticate);

// GET /api/notifications - User notifications
router.get('/', notificationController.getNotifications);

// PATCH /api/notifications/read-all - Mark all read (must come before /:id/read)
router.patch('/read-all', notificationController.markAllAsRead);

// PATCH /api/notifications/:id/read - Mark single read
router.patch(
  '/:id/read',
  validateParams({
    id: { required: true, type: 'string' }
  }),
  notificationController.markAsRead
);

module.exports = router;
