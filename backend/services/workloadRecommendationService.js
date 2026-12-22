'use strict';

const DAY_MS = 24 * 60 * 60 * 1000;
const OPEN_STATUSES = new Set(['TODO', 'IN_PROGRESS', 'IN_REVIEW']);
const PRIORITY_SCORE = { URGENT: 40, HIGH: 20, MEDIUM: 10, LOW: 0 };

function validDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function scoreIssue(issue, now = new Date()) {
  const dueDate = validDate(issue.dueDate);
  let score = 0;
  const reasons = [];
  let deadline = 'No deadline set';

  if (dueDate) {
    const days = Math.ceil((dueDate.getTime() - now.getTime()) / DAY_MS);
    if (days < 0) {
      score += 100;
      deadline = `Overdue by ${Math.abs(days)} day(s)`;
      reasons.push('OVERDUE');
    } else if (days === 0) {
      score += 90;
      deadline = 'Due today';
      reasons.push('DUE_TODAY');
    } else if (days === 1) {
      score += 80;
      deadline = 'Due tomorrow';
      reasons.push('DUE_TOMORROW');
    } else if (days <= 3) {
      score += 50;
      deadline = `Due in ${days} days`;
      reasons.push('DUE_SOON');
    } else if (days <= 7) {
      score += 20;
      deadline = `Due in ${days} days`;
    } else {
      score += 5;
      deadline = `Due in ${days} days`;
    }
  }

  const priority = String(issue.priority || '').toUpperCase();
  score += PRIORITY_SCORE[priority] || 0;
  if (priority === 'URGENT' || priority === 'HIGH') reasons.push(`PRIORITY_${priority}`);

  const status = String(issue.status || '').toUpperCase();
  if (status === 'IN_PROGRESS') score += 15;
  else if (status === 'TODO') score += 10;
  else if (status === 'IN_REVIEW') score += 5;

  const effort = Number(issue.estimatedEffort);
  if (Number.isFinite(effort) && effort > 0) score += 5 / effort;

  return {
    taskId: String(issue.id),
    title: String(issue.title || 'Untitled task'),
    projectId: issue.projectId == null ? null : String(issue.projectId),
    projectKey: issue.projectKey || null,
    priority: priority || 'UNSPECIFIED',
    status: status || 'UNSPECIFIED',
    dueDate: dueDate ? dueDate.toISOString() : null,
    estimatedEffort: Number.isFinite(effort) && effort > 0 ? effort : null,
    score: Number(score.toFixed(2)),
    deadline,
    reasonCodes: reasons
  };
}

function recommendWorkload(issues, options = {}) {
  const now = options.now ? new Date(options.now) : new Date();
  if (Number.isNaN(now.getTime())) throw new TypeError('options.now must be a valid date');

  const pending = (Array.isArray(issues) ? issues : [])
    .filter(issue => issue && issue.id != null && OPEN_STATUSES.has(String(issue.status || '').toUpperCase()))
    .map(issue => scoreIssue(issue, now))
    .sort((a, b) => b.score - a.score || a.taskId.localeCompare(b.taskId));

  return {
    engine: 'rules',
    version: 1,
    generatedAt: now.toISOString(),
    pendingCount: pending.length,
    recommendedTask: pending[0] || null,
    nextTasks: pending.slice(1, 4),
    explanation: pending.length
      ? 'Rule-based recommendation using due date, priority, workflow status and estimated effort. This is not an AI-generated prediction.'
      : 'No unresolved assigned tasks were found.',
    limitations: ['Recommendations are heuristic, not a prediction of actual completion time.']
  };
}

module.exports = { recommendWorkload, scoreIssue };
