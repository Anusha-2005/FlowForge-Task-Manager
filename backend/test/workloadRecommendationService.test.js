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

test('only supported open workflow statuses are recommended', () => {
  const result = recommendWorkload([
    { id: 'todo', status: 'TODO', priority: 'LOW' },
    { id: 'progress', status: 'IN_PROGRESS', priority: 'LOW' },
    { id: 'review', status: 'IN_REVIEW', priority: 'LOW' },
    { id: 'done', status: 'DONE', priority: 'URGENT' },
    { id: 'blocked', status: 'BLOCKED', priority: 'URGENT' }
  ], { now });
  assert.deepEqual(
    [result.recommendedTask.taskId, ...result.nextTasks.map(task => task.taskId)].sort(),
    ['progress', 'review', 'todo'].sort()
  );
  assert.equal(result.pendingCount, 3);
});

test('invalid due dates and unknown priorities fall back without NaN scores', () => {
  const scored = scoreIssue({
    id: 'invalid-date',
    title: 'Unscheduled',
    status: 'TODO',
    priority: 'CUSTOM',
    dueDate: 'not-a-date',
    estimatedEffort: 0
  }, new Date(now));
  assert.equal(scored.dueDate, null);
  assert.equal(scored.deadline, 'No deadline set');
  assert.equal(scored.priority, 'CUSTOM');
  assert.equal(scored.estimatedEffort, null);
  assert.ok(Number.isFinite(scored.score));
});

test('equal scores use task ID as a stable tie breaker', () => {
  const result = recommendWorkload([
    { id: 'task-z', status: 'TODO', priority: 'MEDIUM' },
    { id: 'task-a', status: 'TODO', priority: 'MEDIUM' },
    { id: 'task-m', status: 'TODO', priority: 'MEDIUM' }
  ], { now });
  assert.equal(result.recommendedTask.taskId, 'task-a');
  assert.deepEqual(result.nextTasks.map(task => task.taskId), ['task-m', 'task-z']);
});

test('next task list is capped at three and input records are not mutated', () => {
  const issues = Array.from({ length: 6 }, (_, index) => ({
    id: `task-${index}`,
    title: `Task ${index}`,
    status: 'TODO',
    priority: 'LOW'
  }));
  const original = structuredClone(issues);
  const result = recommendWorkload(issues, { now });
  assert.equal(result.pendingCount, 6);
  assert.equal(result.nextTasks.length, 3);
  assert.deepEqual(issues, original);
});

test('empty and non-array input return a consistent empty result', () => {
  for (const input of [[], null, undefined, 'invalid']) {
    const result = recommendWorkload(input, { now });
    assert.equal(result.pendingCount, 0);
    assert.equal(result.recommendedTask, null);
    assert.deepEqual(result.nextTasks, []);
    assert.equal(result.engine, 'rules');
  }
});
