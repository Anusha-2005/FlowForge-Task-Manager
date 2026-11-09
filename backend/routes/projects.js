const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const { authenticate, authorize } = require('../middleware/auth');
const { validateBody, validateParams } = require('../middleware/validate');

// All project routes require authentication
router.use(authenticate);

// GET /api/projects - All projects with analytics
router.get('/', projectController.getProjects);

// GET /api/projects/:id - Single project details
router.get(
  '/:id',
  validateParams({
    id: { required: true, type: 'string' }
  }),
  projectController.getProject
);

// POST /api/projects - Create project
router.post(
  '/',
  validateBody({
    name: { required: true, type: 'string', minLength: 2 },
    key: { required: true, type: 'string', minLength: 2 },
    description: { required: false, type: 'string' }
  }),
  projectController.createProject
);

// DELETE /api/projects/:id - Delete project (Admins only)
router.delete(
  '/:id',
  authorize(['ADMIN']),
  validateParams({
    id: { required: true, type: 'string' }
  }),
  projectController.deleteProject
);

module.exports = router;
