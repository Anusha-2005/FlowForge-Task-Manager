'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { recommendWorkload } = require('../services/workloadRecommendationService');

const now = '2026-12-22T00:00:00.000Z';
const tasks = [
  { id: 'later', title: 'Later task', status: 'TODO', priority: 'LOW', dueDate: null },
  { id: 'urgent', title: 'Urgent task', status: 'IN_PROGRESS', priority: 'URGENT', dueDate: '2026-12-21' }
];

// Load the coach with a fake model so this test never initializes the database.
const modelPath = require.resolve('../models/issueModel');
require.cache[modelPath] = {
  loaded: true,
  exports: { findAssignedUnresolved: async () => structuredClone(tasks) }
};
const { getWorkloadRecommendations } = require('../services/workloadCoachService');

function mockResponse(selection) {
  return async () => ({
    ok: true,
    json: async () => ({ choices: [{ message: { content: JSON.stringify(selection) } }] })
  });
}

async function runCoach(fetchImpl) {
  const errors = [];
  const result = await getWorkloadRecommendations('mock-user', {
    now,
    aiOptions: {
      config: { endpoint: 'https://mock-provider.invalid/chat', model: 'mock-model', apiKey: 'mock' },
      fetchImpl
    },
    onAiError: error => errors.push(error)
  });
  return { result, errors };
}

async function checkFallback(fetchImpl) {
  const baseline = recommendWorkload(structuredClone(tasks), { now });
  const { result, errors } = await runCoach(fetchImpl);
  assert.equal(errors.length, 1);
  const { fallbackReason, ...recommendation } = result;
  assert.ok(fallbackReason);
  assert.deepEqual(recommendation, baseline);
  return errors[0];
}

test('coach accepts a valid AI selection that differs from the rules', async () => {
  const { result, errors } = await runCoach(mockResponse({
    recommendedTaskId: 'later', nextTaskIds: ['urgent'], explanation: 'Mock selection'
  }));
  assert.deepEqual(errors, []);
  assert.equal(result.engine, 'ai-assisted');
  assert.equal(result.recommendedTask.taskId, 'later');
  assert.deepEqual(result.nextTasks.map(task => task.taskId), ['urgent']);
});

test('coach restores the rules result when AI returns a malformed task ID', async () => {
  const error = await checkFallback(mockResponse({
    recommendedTaskId: ['later'], nextTaskIds: ['urgent']
  }));
  assert.match(error.message, /recommendedTaskId/);
});

test('coach restores the rules result when the provider aborts a stalled request', { timeout: 15000 }, async () => {
  const timeout = new Error('Mock request aborted');
  const error = await checkFallback(async (url, { signal }) => new Promise((resolve, reject) => {
    signal.addEventListener('abort', () => reject(timeout), { once: true });
  }));
  assert.equal(error, timeout);
});

test('coach restores the rules result when the provider is unavailable', async () => {
  const outage = new Error('Mock provider unavailable');
  const error = await checkFallback(async () => { throw outage; });
  assert.equal(error, outage);
});
