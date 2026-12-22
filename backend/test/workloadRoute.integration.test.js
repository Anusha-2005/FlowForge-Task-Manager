'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const issueModel = require('../models/issueModel');
const { JWT_SECRET, jwt } = require('../middleware/auth');
const workloadRouter = require('../routes/workload');

test('workload recommendations require authentication and use the token user ID', async () => {
  const originalFindAssignedUnresolved = issueModel.findAssignedUnresolved;
  const queriedUserIds = [];

  issueModel.findAssignedUnresolved = async userId => {
    queriedUserIds.push(userId);
    return [{
      id: 'task-1',
      title: 'Prepare release',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      dueDate: '2026-12-23',
      estimatedEffort: 2,
      projectName: 'FlowForge',
      projectKey: 'FF'
    }];
  };

  const app = express();
  app.use('/api/workload', workloadRouter);
  app.use((err, req, res, next) => {
    res.status(err.statusCode || 500).json({ message: err.message });
  });

  const server = app.listen(0);
  try {
    await new Promise(resolve => server.once('listening', resolve));
    const address = server.address();
    const baseUrl = `http://127.0.0.1:${address.port}`;

    const unauthenticated = await fetch(`${baseUrl}/api/workload/recommendations`);
    assert.equal(unauthenticated.status, 401);
    assert.deepEqual(queriedUserIds, []);

    const token = jwt.sign({ id: 'user-42', role: 'MEMBER' }, JWT_SECRET, { expiresIn: '1h' });
    const authenticated = await fetch(`${baseUrl}/api/workload/recommendations`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    assert.equal(authenticated.status, 200);
    assert.deepEqual(queriedUserIds, ['user-42']);

    const body = await authenticated.json();
    assert.equal(body.pendingCount, 1);
    assert.equal(body.recommendedTask.taskId, 'task-1');
    assert.equal(body.engine, 'rules');
  } finally {
    issueModel.findAssignedUnresolved = originalFindAssignedUnresolved;
    await new Promise((resolve, reject) => server.close(err => err ? reject(err) : resolve()));
  }
});
