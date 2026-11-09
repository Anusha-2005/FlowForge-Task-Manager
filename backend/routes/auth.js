const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');

// GET /api/auth/me - Current user profile
router.get('/me', authenticate, authController.getMe);

// POST /api/auth/register - Sign up
router.post(
  '/register',
  validateBody({
    name: { required: true, type: 'string', minLength: 2, maxLength: 100 },
    email: { required: true, type: 'email', maxLength: 255 },
    password: { required: true, type: 'string', minLength: 6, maxLength: 128 }
  }),
  authController.register
);

// POST /api/auth/login - Log in
router.post(
  '/login',
  validateBody({
    email: { required: true, type: 'email', maxLength: 255 },
    password: { required: true, type: 'string', minLength: 1, maxLength: 128 }
  }),
  authController.login
);

module.exports = {
  router,
  authenticateToken: authenticate // backwards compatibility alias if imported elsewhere
};
