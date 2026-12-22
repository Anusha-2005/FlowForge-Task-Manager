'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { recommendWorkload, scoreIssue } = require('../services/workloadRecommendationService');

const now = '2026-12-22T12:00:00.000Z';

test('overdue urgent task ranks ahead of tasks with later deadlines', () => {
  const result = recommendWorkload([
    { id: 'a', title: 'Later', status: 'TODO', priority: 'HIGH', dueDate: '2026-12-28', estimatedEffort: 2 },
    { id: 'b', title: 'Late', status: 'IN_PROGRESS', priority: 'URGENT', dueDate: '2026-12-20', estimatedEffort: 3 }
  ], { now });
  assert.equal(result.recommendedTask.taskId, 'b');
  assert.ok(result.recommendedTask.reasonCodes.includes('OVERDUE'));
  assert.equal(result.engine, 'rules');
});

test('completed and malformed records are excluded', () => {
  const result = recommendWorkload([
    { id: 'done', status: 'DONE', priority: 'URGENT' },
    null,
    { title: 'Missing id', status: 'TODO' }
  ], { now });
  assert.equal(result.pendingCount, 0);
  assert.equal(result.recommendedTask, null);
});

test('missing deadline and invalid effort are handled safely', () => {
  const scored = scoreIssue({ id: 1, status: 'TODO', priority: 'LOW', estimatedEffort: 'bad' }, new Date(now));
  assert.equal(scored.deadline, 'No deadline set');
  assert.equal(scored.estimatedEffort, null);
  assert.ok(Number.isFinite(scored.score));
});

test('due today receives a reason code', () => {
  const scored = scoreIssue({ id: 1, status: 'TODO', priority: 'MEDIUM', dueDate: now }, new Date(now));
  assert.ok(scored.reasonCodes.includes('DUE_TODAY'));
});

test('invalid reference date is rejected', () => {
  assert.throws(() => recommendWorkload([], { now: 'not-a-date' }), /valid date/);
});
