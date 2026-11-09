const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');
const { validateBody, validateParams } = require('../middleware/validate');

// All user routes require authentication
router.use(authenticate);

// GET /api/users - Team directory
router.get('/', userController.getUsers);

// PUT /api/users/profile - Update profile
router.put(
  '/profile',
  validateBody({
    name: { required: true, type: 'string', minLength: 1 }
  }),
  userController.updateProfile
);

// PATCH /api/users/:id/role - Update user role (Admins only)
router.patch(
  '/:id/role',
  authorize(['ADMIN']),
  validateParams({
    id: { required: true, type: 'string' }
  }),
  validateBody({
    role: { required: true, enum: ['ADMIN', 'MEMBER'] }
  }),
  userController.updateUserRole
);

module.exports = router;
