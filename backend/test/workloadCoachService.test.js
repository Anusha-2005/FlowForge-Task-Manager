'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const issueModel = require('../models/issueModel');
const { getWorkloadRecommendations } = require('../services/workloadCoachService');

test('workload coach queries only the authenticated user and returns ranked results', async () => {
  const original = issueModel.findAssignedUnresolved;
  let requestedUserId;
  issueModel.findAssignedUnresolved = async userId => {
    requestedUserId = userId;
    return [
      { id: 'task-later', title: 'Later task', status: 'TODO', priority: 'LOW', dueDate: null, projectId: 'p1' },
      { id: 'task-urgent', title: 'Urgent task', status: 'IN_PROGRESS', priority: 'URGENT', dueDate: '2020-01-01', projectId: 'p2' }
    ];
  };

  try {
    const result = await getWorkloadRecommendations('user-123', { now: '2026-12-22T00:00:00.000Z' });
    assert.equal(requestedUserId, 'user-123');
    assert.equal(result.recommendedTask.taskId, 'task-urgent');
    assert.equal(result.pendingCount, 2);
    assert.equal(result.engine, 'rules');
  } finally {
    issueModel.findAssignedUnresolved = original;
  }
});

test('workload coach rejects missing user context', async () => {
  await assert.rejects(() => getWorkloadRecommendations(null), /user ID is required/);
});
