const { describe, it } = require('node:test');
const assert = require('node:assert');

function shouldGenerateReminder(task, existingNotificationMessages = []) {
  if (!task.dueDate || task.status === 'DONE') return false;

  const now = new Date();
  const due = new Date(task.dueDate);
  const diffHours = (due.getTime() - now.getTime()) / (1000 * 60 * 60);

  // If due within next 24 hours and not in the past
  if (diffHours >= 0 && diffHours <= 24) {
    const expectedMsg = `Reminder: Task "${task.title}" is due soon!`;
    const alreadySent = existingNotificationMessages.includes(expectedMsg);
    return !alreadySent;
  }

  return false;
}

describe('Notification & Reminder Engine', () => {
  it('should trigger reminder when task is due within 24 hours', () => {
    const inTenHours = new Date(Date.now() + 10 * 3600 * 1000).toISOString();
    const task = {
      id: 'task-10',
      title: 'Submit Security Audit',
      dueDate: inTenHours,
      status: 'IN_PROGRESS'
    };

    const needsReminder = shouldGenerateReminder(task, []);
    assert.strictEqual(needsReminder, true, 'Task due in 10 hours must trigger reminder');
  });

  it('should NOT trigger reminder if task is already completed', () => {
    const inTwoHours = new Date(Date.now() + 2 * 3600 * 1000).toISOString();
    const task = {
      id: 'task-11',
      title: 'Deploy to Staging',
      dueDate: inTwoHours,
      status: 'DONE'
    };

    const needsReminder = shouldGenerateReminder(task, []);
    assert.strictEqual(needsReminder, false, 'Completed tasks should not generate reminders');
  });

  it('should NOT trigger duplicate reminders if already notified', () => {
    const inFiveHours = new Date(Date.now() + 5 * 3600 * 1000).toISOString();
    const task = {
      id: 'task-12',
      title: 'Review Pull Request',
      dueDate: inFiveHours,
      status: 'TODO'
    };

    const existing = [`Reminder: Task "Review Pull Request" is due soon!`];
    const needsReminder = shouldGenerateReminder(task, existing);
    assert.strictEqual(needsReminder, false, 'Duplicate notifications must be suppressed');
  });

  it('should NOT trigger reminder for tasks due days in the future', () => {
    const inThreeDays = new Date(Date.now() + 72 * 3600 * 1000).toISOString();
    const task = {
      id: 'task-13',
      title: 'Quarterly Planning',
      dueDate: inThreeDays,
      status: 'TODO'
    };

    const needsReminder = shouldGenerateReminder(task, []);
    assert.strictEqual(needsReminder, false);
  });
});

