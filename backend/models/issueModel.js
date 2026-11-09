const db = require('../config/db');

const issueModel = {
  findByIdWithUsers: async (id) => {
    const rows = await db.query(`
      SELECT i.*, 
             u1.name AS assigneeName, u1.imageUrl AS assigneeImageUrl, u1.email AS assigneeEmail,
             u2.name AS reporterName, u2.imageUrl AS reporterImageUrl, u2.email AS reporterEmail
      FROM issues i
      LEFT JOIN users u1 ON i.assigneeId = u1.id
      LEFT JOIN users u2 ON i.reporterId = u2.id
      WHERE i.id = ?
    `, [id]);
    return rows[0] || null;
  },

  findByProject: async (projectId) => {
    return db.query(`
      SELECT i.*, 
             u1.name AS assigneeName, u1.imageUrl AS assigneeImageUrl, u1.email AS assigneeEmail,
             u2.name AS reporterName, u2.imageUrl AS reporterImageUrl, u2.email AS reporterEmail
      FROM issues i
      LEFT JOIN users u1 ON i.assigneeId = u1.id
      LEFT JOIN users u2 ON i.reporterId = u2.id
      WHERE i.projectId = ? 
      ORDER BY i.status, i.order ASC
    `, [projectId]);
  },

  findAssignedUnresolved: async (userId) => {
    return db.query(`
      SELECT i.*, p.name AS projectName, p.key AS projectKey
      FROM issues i
      JOIN projects p ON i.projectId = p.id
      WHERE i.assigneeId = ? AND i.status != 'DONE'
      ORDER BY i.priority DESC
    `, [userId]);
  },

  findPendingWithDueDates: async (userId) => {
    return db.query(`
      SELECT i.*, p.name AS projectName, p.key AS projectKey
      FROM issues i
      JOIN projects p ON i.projectId = p.id
      WHERE i.assigneeId = ? AND i.status != 'DONE' AND i.dueDate IS NOT NULL
    `, [userId]);
  },

  getNextOrder: async (projectId, status) => {
    const rows = await db.query(
      'SELECT COALESCE(MAX(`order`), -1) + 1 AS nextOrder FROM issues WHERE projectId = ? AND status = ?',
      [projectId, status]
    );
    return rows[0].nextOrder;
  },

  create: async ({ id, title, description, status, order, priority, assigneeId, reporterId, projectId, sprintId, dueDate, estimatedEffort }) => {
    await db.query(
      'INSERT INTO issues (id, title, description, status, `order`, priority, assigneeId, reporterId, projectId, sprintId, dueDate, estimatedEffort) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        id,
        title,
        description || null,
        status,
        order,
        priority,
        assigneeId || null,
        reporterId,
        projectId,
        sprintId || null,
        dueDate || null,
        estimatedEffort !== undefined ? parseInt(estimatedEffort, 10) : 1
      ]
    );
    return issueModel.findByIdWithUsers(id);
  },

  update: async (id, fields) => {
    const updates = [];
    const params = [];

    const allowed = ['title', 'description', 'status', 'priority', 'assigneeId', 'sprintId', 'dueDate', 'estimatedEffort', 'order'];
    for (const key of allowed) {
      if (fields[key] !== undefined) {
        updates.push(`\`${key}\` = ?`);
        params.push(fields[key]);
      }
    }

    if (updates.length === 0) return issueModel.findByIdWithUsers(id);

    params.push(id);
    await db.query(`UPDATE issues SET ${updates.join(', ')} WHERE id = ?`, params);
    return issueModel.findByIdWithUsers(id);
  },

  reorderBulk: async (issuesList) => {
    const connection = await db.pool.getConnection();
    try {
      await connection.beginTransaction();
      for (const item of issuesList) {
        await connection.execute(
          'UPDATE issues SET status = ?, `order` = ? WHERE id = ?',
          [item.status, item.order, item.id]
        );
      }
      await connection.commit();
      return true;
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  },

  delete: async (id) => {
    const result = await db.query('DELETE FROM issues WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },

  // Comments
  findCommentsByIssue: async (issueId) => {
    return db.query(`
      SELECT c.*, u.name AS userName, u.imageUrl AS userImageUrl, u.email AS userEmail
      FROM comments c
      JOIN users u ON c.userId = u.id
      WHERE c.issueId = ?
      ORDER BY c.createdAt ASC
    `, [issueId]);
  },

  findCommentById: async (commentId) => {
    const rows = await db.query(`
      SELECT c.*, u.name AS userName, u.imageUrl AS userImageUrl, u.email AS userEmail
      FROM comments c
      JOIN users u ON c.userId = u.id
      WHERE c.id = ?
    `, [commentId]);
    return rows[0] || null;
  },

  addComment: async ({ id, content, issueId, userId }) => {
    await db.query(
      'INSERT INTO comments (id, content, issueId, userId) VALUES (?, ?, ?, ?)',
      [id, content, issueId, userId]
    );
    return issueModel.findCommentById(id);
  }
};

module.exports = issueModel;

