const db = require('../config/db');

const sprintModel = {
  findByProject: async (projectId) => {
    return db.query(
      'SELECT * FROM sprints WHERE projectId = ? ORDER BY createdAt DESC',
      [projectId]
    );
  },

  findById: async (id) => {
    const rows = await db.query('SELECT * FROM sprints WHERE id = ?', [id]);
    return rows[0] || null;
  },

  findByNameAndProject: async (projectId, name) => {
    const rows = await db.query(
      'SELECT id FROM sprints WHERE projectId = ? AND name = ?',
      [projectId, name]
    );
    return rows[0] || null;
  },

  create: async ({ id, name, startDate, endDate, projectId }) => {
    await db.query(
      'INSERT INTO sprints (id, name, startDate, endDate, projectId) VALUES (?, ?, ?, ?, ?)',
      [id, name, new Date(startDate), new Date(endDate), projectId]
    );
    return sprintModel.findById(id);
  },

  updateStatus: async (id, status) => {
    const result = await db.query('UPDATE sprints SET status = ? WHERE id = ?', [status, id]);
    if (result.affectedRows === 0) return null;
    return sprintModel.findById(id);
  },

  getAssigneesInSprint: async (sprintId) => {
    return db.query(
      'SELECT DISTINCT assigneeId FROM issues WHERE sprintId = ? AND assigneeId IS NOT NULL',
      [sprintId]
    );
  }
};

module.exports = sprintModel;

