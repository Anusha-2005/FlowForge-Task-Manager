const db = require('../config/db');

const projectModel = {
  findAll: async () => {
    return db.query('SELECT * FROM projects ORDER BY createdAt DESC');
  },

  findById: async (id) => {
    const rows = await db.query('SELECT * FROM projects WHERE id = ?', [id]);
    return rows[0] || null;
  },

  findByKeyAndOrg: async (orgId, key) => {
    const rows = await db.query(
      'SELECT id FROM projects WHERE organizationId = ? AND `key` = ?',
      [orgId, key]
    );
    return rows[0] || null;
  },

  getStats: async (projectId) => {
    const [issueCounts, sprintCounts] = await Promise.all([
      db.query(
        'SELECT status, COUNT(*) as count FROM issues WHERE projectId = ? GROUP BY status',
        [projectId]
      ),
      db.query(
        'SELECT status, COUNT(*) as count FROM sprints WHERE projectId = ? GROUP BY status',
        [projectId]
      )
    ]);

    const stats = { TODO: 0, IN_PROGRESS: 0, IN_REVIEW: 0, DONE: 0 };
    issueCounts.forEach(row => {
      stats[row.status] = row.count;
    });

    const sprints = { PLANNED: 0, ACTIVE: 0, COMPLETED: 0 };
    sprintCounts.forEach(row => {
      sprints[row.status] = row.count;
    });

    return { stats, sprints };
  },

  create: async ({ id, name, key, description, organizationId }) => {
    await db.query(
      'INSERT INTO projects (id, name, `key`, description, organizationId) VALUES (?, ?, ?, ?, ?)',
      [id, name, key, description || null, organizationId]
    );
    return projectModel.findById(id);
  },

  delete: async (id) => {
    const result = await db.query('DELETE FROM projects WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
};

module.exports = projectModel;

