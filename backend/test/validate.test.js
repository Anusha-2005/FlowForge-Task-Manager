const { describe, it } = require('node:test');
const assert = require('node:assert');
const { validateBody, validateParams } = require('../middleware/validate');

describe('Validation Middleware', () => {
  it('should pass validation when required fields are valid', (t, done) => {
    const middleware = validateBody({
      title: { required: true, type: 'string', minLength: 2 },
      status: { required: true, enum: ['TODO', 'IN_PROGRESS', 'DONE'] }
    });

    const req = {
      body: {
        title: 'Complete documentation',
        status: 'IN_PROGRESS'
      }
    };

    middleware(req, {}, (err) => {
      assert.strictEqual(err, undefined);
      done();
    });
  });

  it('should return 400 error when required field is missing', (t, done) => {
    const middleware = validateBody({
      title: { required: true, type: 'string' }
    });

    const req = { body: {} };

    middleware(req, {}, (err) => {
      assert.ok(err);
      assert.strictEqual(err.statusCode, 400);
      assert.ok(err.message.includes('title is required'));
      done();
    });
  });

  it('should return 400 error when enum value is invalid', (t, done) => {
    const middleware = validateBody({
      priority: { required: true, enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] }
    });

    const req = { body: { priority: 'SUPER_URGENT' } };

    middleware(req, {}, (err) => {
      assert.ok(err);
      assert.strictEqual(err.statusCode, 400);
      assert.ok(err.message.includes('priority must be one of'));
      done();
    });
  });

  it('should validate email format', (t, done) => {
    const middleware = validateBody({
      email: { required: true, type: 'email' }
    });

    const req = { body: { email: 'invalid-email' } };

    middleware(req, {}, (err) => {
      assert.ok(err);
      assert.strictEqual(err.statusCode, 400);
      assert.ok(err.message.includes('valid email'));
      done();
    });
  });

  it('should validate params', (t, done) => {
    const middleware = validateParams({
      id: { required: true, type: 'string' }
    });

    const req = { params: { id: 'proj_123' } };

    middleware(req, {}, (err) => {
      assert.strictEqual(err, undefined);
      done();
    });
  });
});

