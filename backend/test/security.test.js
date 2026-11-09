const { describe, it } = require('node:test');
const assert = require('node:assert');
const { hashPassword, comparePassword } = require('../utils/password');
const { authenticate, authorize, JWT_SECRET, jwt } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');

describe('Security & Authentication Suite', () => {
  describe('Password Hashing & Verification', () => {
    it('should hash password with salt so identical inputs produce unique hashes', async () => {
      const plain = 'SuperSecret123!';
      const hash1 = await hashPassword(plain);
      const hash2 = await hashPassword(plain);

      assert.notStrictEqual(hash1, plain, 'Hash must not equal plaintext');
      assert.notStrictEqual(hash1, hash2, 'Salted hashes must be distinct');
      assert.ok(hash1.startsWith('scrypt:') || hash1.startsWith('$2'), 'Hash format should be scrypt or bcrypt');
    });

    it('should successfully compare correct plaintext against hashed password', async () => {
      const plain = 'CorrectPassword99';
      const hash = await hashPassword(plain);

      const isValid = await comparePassword(plain, hash);
      assert.strictEqual(isValid, true, 'Valid password must return true');
    });

    it('should reject incorrect password', async () => {
      const hash = await hashPassword('ActualPassword');
      const isValid = await comparePassword('WrongPassword', hash);
      assert.strictEqual(isValid, false, 'Invalid password must return false');
    });

    it('should handle legacy plaintext passwords for smooth database migration', async () => {
      const isValid = await comparePassword('legacyPass', 'legacyPass');
      const isMismatch = await comparePassword('legacyPass', 'differentPass');

      assert.strictEqual(isValid, true, 'Matching legacy password must return true');
      assert.strictEqual(isMismatch, false, 'Mismatched legacy password must return false');
    });

    it('should safely return false for empty or null passwords', async () => {
      assert.strictEqual(await comparePassword(null, 'hash'), false);
      assert.strictEqual(await comparePassword('', 'hash'), false);
      assert.strictEqual(await comparePassword('password', null), false);
    });
  });

  describe('JWT Authentication Middleware', () => {
    it('should authenticate valid bearer token and populate req.user with role', (t, done) => {
      const token = jwt.sign(
        { id: 'usr_1', email: 'test@flowforge.app', role: 'ADMIN' },
        JWT_SECRET,
        { expiresIn: '1h' }
      );

      const req = { headers: { authorization: `Bearer ${token}` } };
      const res = {};

      authenticate(req, res, (err) => {
        assert.strictEqual(err, undefined);
        assert.ok(req.user);
        assert.strictEqual(req.user.id, 'usr_1');
        assert.strictEqual(req.user.email, 'test@flowforge.app');
        assert.strictEqual(req.user.role, 'ADMIN');
        done();
      });
    });

    it('should return 401 when Authorization header is missing', (t, done) => {
      const req = { headers: {} };
      authenticate(req, {}, (err) => {
        assert.ok(err);
        assert.strictEqual(err.statusCode, 401);
        assert.ok(err.message.includes('Access token required'));
        done();
      });
    });

    it('should return 401 when Authorization header is malformed', (t, done) => {
      const req = { headers: { authorization: 'Basic xyz' } };
      authenticate(req, {}, (err) => {
        assert.ok(err);
        assert.strictEqual(err.statusCode, 401);
        assert.ok(err.message.includes('Bearer'));
        done();
      });
    });

    it('should return 401 when token has expired', (t, done) => {
      const expiredToken = jwt.sign(
        { id: 'usr_1', email: 'test@flowforge.app', role: 'MEMBER' },
        JWT_SECRET,
        { expiresIn: '-1s' } // Expired immediately
      );

      const req = { headers: { authorization: `Bearer ${expiredToken}` } };
      authenticate(req, {}, (err) => {
        assert.ok(err);
        assert.strictEqual(err.statusCode, 401);
        assert.ok(err.message.includes('expired'));
        done();
      });
    });
  });

  describe('Role-Based Access Control (RBAC) Middleware', () => {
    it('should allow user with matching ADMIN role', (t, done) => {
      const req = { user: { id: 'admin_1', role: 'ADMIN' } };
      const guard = authorize(['ADMIN']);

      guard(req, {}, (err) => {
        assert.strictEqual(err, undefined);
        done();
      });
    });

    it('should deny user without matching role (403 Forbidden)', (t, done) => {
      const req = { user: { id: 'member_1', role: 'MEMBER' } };
      const guard = authorize(['ADMIN']);

      guard(req, {}, (err) => {
        assert.ok(err);
        assert.strictEqual(err.statusCode, 403);
        assert.ok(err.message.includes('permission'));
        done();
      });
    });

    it('should support multiple roles in guard', (t, done) => {
      const req = { user: { id: 'member_1', role: 'MEMBER' } };
      const guard = authorize(['ADMIN', 'MEMBER']);

      guard(req, {}, (err) => {
        assert.strictEqual(err, undefined);
        done();
      });
    });
  });

  describe('Input Validation & Constraints', () => {
    it('should enforce password minimum length on registration', (t, done) => {
      const middleware = validateBody({
        password: { required: true, type: 'string', minLength: 6 }
      });

      const req = { body: { password: '123' } };

      middleware(req, {}, (err) => {
        assert.ok(err);
        assert.strictEqual(err.statusCode, 400);
        assert.ok(err.message.includes('at least 6 characters'));
        done();
      });
    });

    it('should enforce maxLength limit to prevent buffer overflow attacks', (t, done) => {
      const middleware = validateBody({
        name: { required: true, type: 'string', maxLength: 10 }
      });

      const req = { body: { name: 'A'.repeat(50) } };

      middleware(req, {}, (err) => {
        assert.ok(err);
        assert.strictEqual(err.statusCode, 400);
        assert.ok(err.message.includes('cannot exceed 10 characters'));
        done();
      });
    });
  });
});
