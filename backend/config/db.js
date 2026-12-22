const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_NAME || 'neondb',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

let isMysqlConnected = false;

// In-memory mock data store for standalone local development without MySQL
const inMemoryStore = {
  users: [
    {
      id: 'user_default',
      name: 'Anusha',
      email: 'anurama013@gmail.com',
      imageUrl: 'https://avatar.iran.liara.run/public/girl',
      password: 'scrypt:d47f471a8f74f764cc699bfcf75f8e1f:20074a0486177507908ab73ff88709daec63c45c75908aefede56845bd3bcefd932016f73738d8a60ae628068c2b8342242cfb1715b0c4b6a50c031912573fe1',
      role: 'ADMIN',
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ],
  projects: [
    {
      id: 'proj_default',
      name: 'FlowForge Core Engine',
      key: 'FF',
      description: 'Main product workspace, real-time board, and workflow automation system.',
      organizationId: 'org_default',
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ],
  sprints: [
    {
      id: 'sprint_1',
      name: 'Sprint 1 - Foundation',
      startDate: new Date(),
      endDate: new Date(Date.now() + 14 * 86400000),
      status: 'ACTIVE',
      projectId: 'proj_default',
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ],
  issues: [
    {
      id: 'issue_1',
      title: 'Architect Real-time Kanban Engine',
      description: 'Implement drag-and-drop state syncing with Socket.io',
      status: 'IN_PROGRESS',
      order: 1,
      priority: 'HIGH',
      assigneeId: 'user_default',
      reporterId: 'user_default',
      projectId: 'proj_default',
      sprintId: 'sprint_1',
      dueDate: new Date(Date.now() + 2 * 86400000),
      estimatedEffort: 3,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: 'issue_2',
      title: 'Configure Role-Based Access Controls',
      description: 'Protect destructive endpoints and assign Admin / Member permissions',
      status: 'DONE',
      order: 2,
      priority: 'URGENT',
      assigneeId: 'user_default',
      reporterId: 'user_default',
      projectId: 'proj_default',
      sprintId: 'sprint_1',
      dueDate: new Date(Date.now() - 1 * 86400000),
      estimatedEffort: 2,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: 'issue_3',
      title: 'Design FlowForge Dark/Light Theme System',
      description: 'Ensure contrast and WCAG compliance across all screens',
      status: 'TODO',
      order: 3,
      priority: 'MEDIUM',
      assigneeId: 'user_default',
      reporterId: 'user_default',
      projectId: 'proj_default',
      sprintId: 'sprint_1',
      dueDate: new Date(Date.now() + 5 * 86400000),
      estimatedEffort: 2,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ],
  comments: [],
  notifications: [
    {
      id: 'notif_1',
      message: 'Welcome to FlowForge! Your project workspace is initialized.',
      userId: 'user_default',
      isRead: 0,
      createdAt: new Date()
    }
  ]
};

// Check MySQL connectivity on launch
pool.getConnection()
  .then(conn => {
    isMysqlConnected = true;
    conn.release();
    console.log('Successfully connected to MySQL database.');
  })
  .catch(err => {
    isMysqlConnected = false;
    console.warn(`[FlowForge] MySQL not reachable (${err.code || err.message}).`);
    console.log('[FlowForge] Active Mode: Resilient In-Memory Data Store (Instant Localhost Experience).');
  });

/**
 * Executes a SQL query against MySQL or falls back to in-memory store if MySQL is unavailable.
 */
async function query(sql, params = []) {
  if (isMysqlConnected) {
    try {
      const [results] = await pool.execute(sql, params);
      return results;
    } catch (err) {
      // If MySQL drops, fallback gracefully
      if (err.code === 'ECONNREFUSED' || err.code === 'PROTOCOL_CONNECTION_LOST') {
        isMysqlConnected = false;
      } else {
        throw err;
      }
    }
  }

  // Production must never silently serve synthetic or stale in-memory data.
  if (process.env.NODE_ENV === 'production') {
    const error = new Error('MySQL is unavailable; in-memory fallback is disabled in production.');
    error.code = 'DB_UNAVAILABLE';
    throw error;
  }

  // In-memory fallback is restricted to local development and test environments.
  return executeInMemoryQuery(sql, params);
}

function executeInMemoryQuery(sql, params) {
  const normalized = sql.trim().replace(/\s+/g, ' ');

  // USERS QUERIES
  if (/^SELECT .* FROM users WHERE id = \?/i.test(normalized)) {
    return inMemoryStore.users.filter(u => u.id === params[0]);
  }
  if (/^SELECT .* FROM users WHERE email = \?/i.test(normalized)) {
    return inMemoryStore.users.filter(u => u.email.toLowerCase() === String(params[0]).toLowerCase());
  }
  if (/^SELECT .* FROM users ORDER BY name ASC/i.test(normalized)) {
    return [...inMemoryStore.users].sort((a, b) => a.name.localeCompare(b.name));
  }
  if (/^INSERT INTO users/i.test(normalized)) {
    const [id, name, email, imageUrl, password, role] = params;
    const newUser = { id, name, email, imageUrl, password, role: role || 'MEMBER', createdAt: new Date(), updatedAt: new Date() };
    inMemoryStore.users.push(newUser);
    return { insertId: id, affectedRows: 1 };
  }
  if (/^UPDATE users SET .* WHERE id = \?/i.test(normalized)) {
    const id = params[params.length - 1];
    const user = inMemoryStore.users.find(u => u.id === id);
    if (user) {
      if (params.length === 3) {
        user.name = params[0];
        user.imageUrl = params[1];
      } else if (params.length === 4) {
        user.name = params[0];
        user.imageUrl = params[1];
        user.password = params[2];
      }
      user.updatedAt = new Date();
    }
    return { affectedRows: user ? 1 : 0 };
  }
  if (/^UPDATE users SET role = \? WHERE id = \?/i.test(normalized)) {
    const [role, id] = params;
    const user = inMemoryStore.users.find(u => u.id === id);
    if (user) user.role = role;
    return { affectedRows: user ? 1 : 0 };
  }

  // PROJECTS QUERIES
  if (/^SELECT .* FROM projects ORDER BY createdAt DESC/i.test(normalized)) {
    return [...inMemoryStore.projects].sort((a, b) => b.createdAt - a.createdAt);
  }
  if (/^SELECT .* FROM projects WHERE id = \?/i.test(normalized)) {
    return inMemoryStore.projects.filter(p => p.id === params[0]);
  }
  if (/^SELECT .* FROM projects WHERE organizationId = \? AND `?key`? = \?/i.test(normalized)) {
    return inMemoryStore.projects.filter(p => p.organizationId === params[0] && p.key === params[1]);
  }
  if (/^INSERT INTO projects/i.test(normalized)) {
    const [id, name, key, description, organizationId] = params;
    const newProj = { id, name, key, description, organizationId, createdAt: new Date(), updatedAt: new Date() };
    inMemoryStore.projects.push(newProj);
    return { insertId: id, affectedRows: 1 };
  }
  if (/^DELETE FROM projects WHERE id = \?/i.test(normalized)) {
    const id = params[0];
    inMemoryStore.projects = inMemoryStore.projects.filter(p => p.id !== id);
    inMemoryStore.issues = inMemoryStore.issues.filter(i => i.projectId !== id);
    inMemoryStore.sprints = inMemoryStore.sprints.filter(s => s.projectId !== id);
    return { affectedRows: 1 };
  }

  // STATS QUERIES
  if (/^SELECT status, COUNT\(\*\) as count FROM issues WHERE projectId = \? GROUP BY status/i.test(normalized)) {
    const projectId = params[0];
    const counts = {};
    inMemoryStore.issues.filter(i => i.projectId === projectId).forEach(i => {
      counts[i.status] = (counts[i.status] || 0) + 1;
    });
    return Object.entries(counts).map(([status, count]) => ({ status, count }));
  }
  if (/^SELECT status, COUNT\(\*\) as count FROM sprints WHERE projectId = \? GROUP BY status/i.test(normalized)) {
    const projectId = params[0];
    const counts = {};
    inMemoryStore.sprints.filter(s => s.projectId === projectId).forEach(s => {
      counts[s.status] = (counts[s.status] || 0) + 1;
    });
    return Object.entries(counts).map(([status, count]) => ({ status, count }));
  }

  // SPRINTS QUERIES
  if (/^SELECT .* FROM sprints WHERE projectId = \? ORDER BY createdAt DESC/i.test(normalized)) {
    return inMemoryStore.sprints.filter(s => s.projectId === params[0]).sort((a, b) => b.createdAt - a.createdAt);
  }
  if (/^SELECT .* FROM sprints WHERE id = \?/i.test(normalized)) {
    return inMemoryStore.sprints.filter(s => s.id === params[0]);
  }
  if (/^SELECT .* FROM sprints WHERE projectId = \? AND name = \?/i.test(normalized)) {
    return inMemoryStore.sprints.filter(s => s.projectId === params[0] && s.name === params[1]);
  }
  if (/^INSERT INTO sprints/i.test(normalized)) {
    const [id, name, startDate, endDate, status, projectId] = params;
    const newSprint = { id, name, startDate: new Date(startDate), endDate: new Date(endDate), status: status || 'PLANNED', projectId, createdAt: new Date(), updatedAt: new Date() };
    inMemoryStore.sprints.push(newSprint);
    return { insertId: id, affectedRows: 1 };
  }
  if (/^UPDATE sprints SET status = \? WHERE id = \?/i.test(normalized)) {
    const [status, id] = params;
    const sprint = inMemoryStore.sprints.find(s => s.id === id);
    if (sprint) sprint.status = status;
    return { affectedRows: sprint ? 1 : 0 };
  }

  // ISSUES QUERIES
  if (/^SELECT .* FROM issues/i.test(normalized)) {
    if (/WHERE projectId = \?/i.test(normalized)) {
      const projId = params[0];
      return inMemoryStore.issues.filter(i => i.projectId === projId).map(i => ({
        ...i,
        assigneeName: inMemoryStore.users.find(u => u.id === i.assigneeId)?.name || null,
        assigneeEmail: inMemoryStore.users.find(u => u.id === i.assigneeId)?.email || null,
        assigneeImageUrl: inMemoryStore.users.find(u => u.id === i.assigneeId)?.imageUrl || null,
        reporterName: inMemoryStore.users.find(u => u.id === i.reporterId)?.name || 'User'
      }));
    }
    if (/WHERE id = \?/i.test(normalized)) {
      const issue = inMemoryStore.issues.find(i => i.id === params[0]);
      if (!issue) return [];
      return [{
        ...issue,
        assigneeName: inMemoryStore.users.find(u => u.id === issue.assigneeId)?.name || null,
        assigneeEmail: inMemoryStore.users.find(u => u.id === issue.assigneeId)?.email || null,
        assigneeImageUrl: inMemoryStore.users.find(u => u.id === issue.assigneeId)?.imageUrl || null,
        reporterName: inMemoryStore.users.find(u => u.id === issue.reporterId)?.name || 'User'
      }];
    }
    if (/WHERE assigneeId = \?/i.test(normalized)) {
      return inMemoryStore.issues.filter(i => i.assigneeId === params[0] && i.status !== 'DONE').map(i => ({
        ...i,
        projectName: inMemoryStore.projects.find(p => p.id === i.projectId)?.name || 'Project'
      }));
    }
    return inMemoryStore.issues;
  }
  if (/^INSERT INTO issues/i.test(normalized)) {
    const [id, title, description, status, order, priority, assigneeId, reporterId, projectId, sprintId, dueDate, estimatedEffort] = params;
    const newIssue = {
      id, title, description, status, order, priority,
      assigneeId: assigneeId || null,
      reporterId,
      projectId,
      sprintId: sprintId || null,
      dueDate: dueDate ? new Date(dueDate) : null,
      estimatedEffort: estimatedEffort || 1,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    inMemoryStore.issues.push(newIssue);
    return { insertId: id, affectedRows: 1 };
  }
  if (/^UPDATE issues SET .* WHERE id = \?/i.test(normalized)) {
    const id = params[params.length - 1];
    const issue = inMemoryStore.issues.find(i => i.id === id);
    if (issue) {
      if (/SET status = \?, `order` = \?/i.test(normalized)) {
        issue.status = params[0];
        issue.order = params[1];
      }
      issue.updatedAt = new Date();
    }
    return { affectedRows: issue ? 1 : 0 };
  }
  if (/^DELETE FROM issues WHERE id = \?/i.test(normalized)) {
    const id = params[0];
    inMemoryStore.issues = inMemoryStore.issues.filter(i => i.id !== id);
    return { affectedRows: 1 };
  }

  // NOTIFICATIONS
  if (/^SELECT .* FROM notifications WHERE userId = \?/i.test(normalized)) {
    return inMemoryStore.notifications.filter(n => n.userId === params[0]);
  }
  if (/^INSERT INTO notifications/i.test(normalized)) {
    const [id, message, userId] = params;
    inMemoryStore.notifications.push({ id, message, userId, isRead: 0, createdAt: new Date() });
    return { insertId: id, affectedRows: 1 };
  }
  if (/^UPDATE notifications SET isRead = TRUE WHERE id = \?/i.test(normalized)) {
    const notif = inMemoryStore.notifications.find(n => n.id === params[0]);
    if (notif) notif.isRead = 1;
    return { affectedRows: notif ? 1 : 0 };
  }
  if (/^UPDATE notifications SET isRead = TRUE WHERE userId = \?/i.test(normalized)) {
    inMemoryStore.notifications.filter(n => n.userId === params[0]).forEach(n => { n.isRead = 1; });
    return { affectedRows: 1 };
  }

  // Default fallback for unrecognized queries
  return [];
}

module.exports = {
  pool,
  query,
  inMemoryStore
};
