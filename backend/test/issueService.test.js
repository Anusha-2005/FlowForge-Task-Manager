const { describe, it } = require('node:test');
const assert = require('node:assert');

// Pure logic functions simulating FlowForge task management behaviors
function isTaskOverdue(dueDate, status) {
  if (!dueDate || status === 'DONE') return false;
  const now = new Date();
  const todayOnly = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const due = new Date(dueDate);
  const dueOnly = new Date(due.getFullYear(), due.getMonth(), due.getDate());
  return dueOnly < todayOnly;
}

function filterTasks(tasks, { status = 'ALL', priority = 'ALL', query = '', sprintId = 'all' } = {}) {
  return tasks.filter(task => {
    if (status !== 'ALL' && task.status !== status) return false;
    if (priority !== 'ALL' && task.priority !== priority) return false;
    if (sprintId === 'backlog' && task.sprintId) return false;
    if (sprintId !== 'all' && sprintId !== 'backlog' && task.sprintId !== sprintId) return false;
    if (query && query.trim()) {
      const q = query.trim().toLowerCase();
      const matchTitle = (task.title || '').toLowerCase().includes(q);
      const matchDesc = (task.description || '').toLowerCase().includes(q);
      if (!matchTitle && !matchDesc) return false;
    }
    return true;
  });
}

function computeProjectProgress(issues = []) {
  const total = issues.length;
  if (total === 0) return { total: 0, done: 0, percentage: 0 };
  const done = issues.filter(i => i.status === 'DONE').length;
  const percentage = Math.round((done / total) * 100);
  return { total, done, percentage };
}

describe('Task & Issue Business Logic Suite', () => {
  const mockTasks = [
    {
      id: 'task-1',
      title: 'Design FlowForge Architecture',
      description: 'Create modular controllers and services',
      status: 'DONE',
      priority: 'HIGH',
      dueDate: '2026-01-01T00:00:00.000Z',
      sprintId: 'sprint-1'
    },
    {
      id: 'task-2',
      title: 'Implement Role-Based Access Control',
      description: 'Add ADMIN and MEMBER role checks',
      status: 'IN_PROGRESS',
      priority: 'URGENT',
      dueDate: '2025-01-01T00:00:00.000Z', // Past date
      sprintId: 'sprint-1'
    },
    {
      id: 'task-3',
      title: 'Setup GitHub Actions CI',
      description: 'Automate build, lint, and test execution',
      status: 'TODO',
      priority: 'MEDIUM',
      dueDate: '2027-12-31T00:00:00.000Z', // Future date
      sprintId: null
    },
    {
      id: 'task-4',
      title: 'Fix Mobile Header Overflow',
      description: 'Improve UI responsiveness on small screens',
      status: 'IN_REVIEW',
      priority: 'LOW',
      dueDate: null,
      sprintId: 'sprint-2'
    }
  ];

  describe('Overdue Detection', () => {
    it('should flag tasks with past due date as overdue if status is not DONE', () => {
      const isOverdue = isTaskOverdue(mockTasks[1].dueDate, mockTasks[1].status);
      assert.strictEqual(isOverdue, true, 'Unfinished task with past due date should be overdue');
    });

    it('should NOT flag tasks as overdue if status is DONE, even if due date is in the past', () => {
      const isOverdue = isTaskOverdue(mockTasks[0].dueDate, mockTasks[0].status);
      assert.strictEqual(isOverdue, false, 'Completed tasks must never be marked overdue');
    });

    it('should NOT flag future or date-less tasks as overdue', () => {
      assert.strictEqual(isTaskOverdue(mockTasks[2].dueDate, mockTasks[2].status), false);
      assert.strictEqual(isTaskOverdue(null, 'TODO'), false);
    });
  });

  describe('Search & Filter Engine', () => {
    it('should filter tasks by status correctly', () => {
      const inProgress = filterTasks(mockTasks, { status: 'IN_PROGRESS' });
      assert.strictEqual(inProgress.length, 1);
      assert.strictEqual(inProgress[0].id, 'task-2');
    });

    it('should filter tasks by priority correctly', () => {
      const urgentTasks = filterTasks(mockTasks, { priority: 'URGENT' });
      assert.strictEqual(urgentTasks.length, 1);
      assert.strictEqual(urgentTasks[0].priority, 'URGENT');
    });

    it('should filter backlog tasks (no sprintId)', () => {
      const backlog = filterTasks(mockTasks, { sprintId: 'backlog' });
      assert.strictEqual(backlog.length, 1);
      assert.strictEqual(backlog[0].id, 'task-3');
    });

    it('should search tasks by title (case-insensitive)', () => {
      const results = filterTasks(mockTasks, { query: 'flowforge' });
      assert.strictEqual(results.length, 1);
      assert.strictEqual(results[0].id, 'task-1');
    });

    it('should search tasks by description keyword', () => {
      const results = filterTasks(mockTasks, { query: 'responsiveness' });
      assert.strictEqual(results.length, 1);
      assert.strictEqual(results[0].id, 'task-4');
    });

    it('should combine multiple filter criteria simultaneously', () => {
      const results = filterTasks(mockTasks, {
        status: 'IN_PROGRESS',
        priority: 'URGENT',
        sprintId: 'sprint-1',
        query: 'access'
      });
      assert.strictEqual(results.length, 1);
      assert.strictEqual(results[0].id, 'task-2');
    });
  });

  describe('Project Progress Computation', () => {
    it('should compute correct completion percentage', () => {
      const { total, done, percentage } = computeProjectProgress(mockTasks);
      assert.strictEqual(total, 4);
      assert.strictEqual(done, 1);
      assert.strictEqual(percentage, 25);
    });

    it('should handle empty projects gracefully', () => {
      const { total, done, percentage } = computeProjectProgress([]);
      assert.strictEqual(total, 0);
      assert.strictEqual(done, 0);
      assert.strictEqual(percentage, 0);
    });
  });
});

