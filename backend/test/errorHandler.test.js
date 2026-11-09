const { describe, it } = require('node:test');
const assert = require('node:assert');
const AppError = require('../utils/AppError');
const { errorHandler, notFoundHandler } = require('../middleware/errorHandler');

describe('Error Handling Middleware', () => {
  it('should create an operational AppError with status code', () => {
    const error = new AppError('Resource not found', 404);
    assert.strictEqual(error.message, 'Resource not found');
    assert.strictEqual(error.statusCode, 404);
    assert.strictEqual(error.status, 'fail');
    assert.strictEqual(error.isOperational, true);
  });

  it('should format AppError into standardized JSON response', () => {
    const error = new AppError('Project key collision', 409);
    let capturedStatus = null;
    let capturedJson = null;

    const res = {
      status(code) {
        capturedStatus = code;
        return this;
      },
      json(data) {
        capturedJson = data;
        return this;
      }
    };

    errorHandler(error, { method: 'POST', url: '/api/projects' }, res, () => {});

    assert.strictEqual(capturedStatus, 409);
    assert.strictEqual(capturedJson.status, 'fail');
    assert.strictEqual(capturedJson.error, 'Project key collision');
  });

  it('should handle MySQL ER_DUP_ENTRY error as 409 Conflict', () => {
    const sqlError = new Error('Duplicate entry');
    sqlError.code = 'ER_DUP_ENTRY';

    let capturedStatus = null;
    let capturedJson = null;

    const res = {
      status(code) {
        capturedStatus = code;
        return this;
      },
      json(data) {
        capturedJson = data;
        return this;
      }
    };

    errorHandler(sqlError, { method: 'POST', url: '/api/projects' }, res, () => {});

    assert.strictEqual(capturedStatus, 409);
    assert.ok(capturedJson.error.includes('already exists'));
  });

  it('should handle 404 Not Found for unmatched routes', (t, done) => {
    const req = { method: 'GET', originalUrl: '/api/unknown' };
    notFoundHandler(req, {}, (err) => {
      assert.ok(err);
      assert.strictEqual(err.statusCode, 404);
      assert.ok(err.message.includes('Route not found'));
      done();
    });
  });
});

