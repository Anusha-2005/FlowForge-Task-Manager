const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');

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

module.exports = router;
