import { describe, it } from 'node:test';
import assert from 'node:assert';

// Frontend helper functions tested in isolation
function validateRegistrationForm({ name, email, password }) {
  const errors = [];
  if (!name || name.trim().length < 2) {
    errors.push('Full name must be at least 2 characters.');
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email.trim())) {
    errors.push('Please enter a valid email address.');
  }
  if (!password || password.length < 6) {
    errors.push('Password must be at least 6 characters long.');
  }
  return { isValid: errors.length === 0, errors };
}

function calculateProgress(total, done) {
  if (!total || total <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((done / total) * 100)));
}

function formatOverdueLabel(dueDate, status) {
  if (!dueDate || status === 'DONE') return null;
  const now = new Date();
  const todayOnly = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const due = new Date(dueDate);
  const dueOnly = new Date(due.getFullYear(), due.getMonth(), due.getDate());

  if (dueOnly < todayOnly) {
    const diffDays = Math.round((todayOnly.getTime() - dueOnly.getTime()) / (1000 * 3600 * 24));
    return `${diffDays} day${diffDays > 1 ? 's' : ''} overdue`;
  }
  return null;
}

describe('Frontend Logic & Utilities Suite', () => {
  describe('Form Validation', () => {
    it('should validate complete and correct registration input', () => {
      const result = validateRegistrationForm({
        name: 'Jane Doe',
        email: 'jane@flowforge.app',
        password: 'password123'
      });
      assert.strictEqual(result.isValid, true);
      assert.strictEqual(result.errors.length, 0);
    });

    it('should catch invalid emails and short passwords', () => {
      const result = validateRegistrationForm({
        name: 'J',
        email: 'not-an-email',
        password: '123'
      });
      assert.strictEqual(result.isValid, false);
      assert.strictEqual(result.errors.length, 3);
    });
  });

  describe('Progress Calculation', () => {
    it('should calculate accurate percentage', () => {
      assert.strictEqual(calculateProgress(10, 4), 40);
      assert.strictEqual(calculateProgress(3, 1), 33);
      assert.strictEqual(calculateProgress(0, 0), 0);
    });

    it('should clamp bounds between 0 and 100', () => {
      assert.strictEqual(calculateProgress(5, 10), 100);
      assert.strictEqual(calculateProgress(-1, 0), 0);
    });
  });

  describe('Overdue Label Formatting', () => {
    it('should generate human-readable overdue badge for past deadlines', () => {
      const twoDaysAgo = new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString();
      const label = formatOverdueLabel(twoDaysAgo, 'TODO');
      assert.ok(label && label.includes('overdue'));
    });

    it('should return null for completed or future tasks', () => {
      const past = new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString();
      assert.strictEqual(formatOverdueLabel(past, 'DONE'), null);

      const future = new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString();
      assert.strictEqual(formatOverdueLabel(future, 'IN_PROGRESS'), null);
    });
  });
});

