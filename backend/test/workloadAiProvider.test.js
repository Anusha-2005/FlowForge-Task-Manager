'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  getProviderConfig,
  parseProviderContent,
  validateAiRecommendation,
  requestAiRecommendation
} = require('../services/workloadAiProvider');

const safeConfig = Object.freeze({
  endpoint: 'https://mock-provider.invalid/chat',
  apiKey: 'mock-api-key-not-real',
  model: 'mock-model'
});
const baseline = {
  engine: 'rules',
  pendingCount: 2,
  recommendedTask: { taskId: 'mock-task-1', title: 'Prepare report', priority: 'HIGH', status: 'TODO' },
  nextTasks: [{ taskId: 'mock-task-2', title: 'Review report', priority: 'LOW', status: 'TODO' }],
  limitations: []
};

test('provider configuration is dependency-injected and validates endpoint', () => {
  assert.equal(getProviderConfig(), null);
  assert.equal(getProviderConfig({ endpoint: 'http://example.com', apiKey: 'mock', model: 'mock' }), null);
  assert.deepEqual(getProviderConfig(safeConfig), safeConfig);
});

test('provider response parser rejects malformed JSON', () => {
  assert.deepEqual(parseProviderContent('{"recommendedTaskId":"mock-task-2","nextTaskIds":[]}'), {
    recommendedTaskId: 'mock-task-2',
    nextTaskIds: []
  });
  assert.throws(() => parseProviderContent('not-json'));
});

test('AI result can only select tasks in the supplied user task list', () => {
  const result = validateAiRecommendation({
    recommendedTaskId: 'mock-task-2',
    nextTaskIds: ['mock-task-1'],
    explanation: 'Review the report first.'
  }, baseline);
  assert.equal(result.engine, 'ai-assisted');
  assert.equal(result.recommendedTask.taskId, 'mock-task-2');
  assert.equal(result.nextTasks[0].taskId, 'mock-task-1');
  assert.throws(() => validateAiRecommendation({
    recommendedTaskId: 'another-users-task',
    nextTaskIds: [],
    explanation: 'Invalid'
  }, baseline), /outside the authenticated task list/);
});

test('malformed AI selections are rejected without coercing task IDs', () => {
  for (const candidate of [
    {},
    { nextTaskIds: [] },
    { recommendedTaskId: ['mock-task-1'], nextTaskIds: [] },
    { recommendedTaskId: 'mock-task-1' },
    { recommendedTaskId: 'mock-task-1', nextTaskIds: 'mock-task-2' },
    { recommendedTaskId: 'mock-task-1', nextTaskIds: [['mock-task-2']] }
  ]) {
    assert.throws(() => validateAiRecommendation(candidate, baseline), /recommendedTaskId|invalid next task IDs/);
  }
});

test('request sends only minimal task metadata and validates mocked provider output', async () => {
  let requestBody;
  const result = await requestAiRecommendation(baseline, {
    config: safeConfig,
    fetchImpl: async (url, options) => {
      assert.equal(url, safeConfig.endpoint);
      requestBody = JSON.parse(options.body);
      return {
        ok: true,
        json: async () => ({
          choices: [{ message: { content: JSON.stringify({
            recommendedTaskId: 'mock-task-2',
            nextTaskIds: ['mock-task-1'],
            explanation: 'Mock recommendation.'
          }) } }]
        })
      };
    }
  });
  const sentTasks = JSON.parse(requestBody.messages[1].content).tasks;
  assert.deepEqual(sentTasks.map(task => task.taskId), ['mock-task-1', 'mock-task-2']);
  assert.equal(JSON.stringify(sentTasks).includes('mock-api-key-not-real'), false);
  assert.equal(result.recommendedTask.taskId, 'mock-task-2');
});

test('provider HTTP failure is surfaced to caller for deterministic fallback', async () => {
  await assert.rejects(() => requestAiRecommendation(baseline, {
    config: safeConfig,
    fetchImpl: async () => ({ ok: false, status: 503 })
  }), /status 503/);
});
