const db = require('../config/db');

const notificationModel = {
  findByUser: async (userId) => {
    return db.query(
      'SELECT * FROM notifications WHERE userId = ? ORDER BY createdAt DESC',
      [userId]
    );
  },

  existsForUserAndMessage: async (userId, message) => {
    const rows = await db.query(
      'SELECT id FROM notifications WHERE userId = ? AND message = ?',
      [userId, message]
    );
    return rows.length > 0;
  },

  create: async ({ id, message, userId }) => {
    await db.query(
      'INSERT INTO notifications (id, message, userId) VALUES (?, ?, ?)',
      [id, message, userId]
    );
    return { id, message, userId, isRead: 0, createdAt: new Date() };
  },

  markAsRead: async (id, userId) => {
    const result = await db.query(
      'UPDATE notifications SET isRead = TRUE WHERE id = ? AND userId = ?',
      [id, userId]
    );
    return result.affectedRows > 0;
  },

  markAllAsRead: async (userId) => {
    await db.query(
      'UPDATE notifications SET isRead = TRUE WHERE userId = ?',
      [userId]
    );
    return true;
  }
};

module.exports = notificationModel;

