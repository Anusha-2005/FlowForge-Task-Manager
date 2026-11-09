const express = require('express');
const router = express.Router();
const sprintController = require('../controllers/sprintController');
const { authenticate } = require('../middleware/auth');
const { validateBody, validateParams } = require('../middleware/validate');

// All sprint routes require authentication
router.use(authenticate);

// POST /api/sprints - Create sprint / phase
router.post(
  '/',
  validateBody({
    name: { required: true, type: 'string', minLength: 2 },
    startDate: { required: true, type: 'date' },
    endDate: { required: true, type: 'date' },
    projectId: { required: true, type: 'string' }
  }),
  sprintController.createSprint
);

// PATCH /api/sprints/:id/status - Update sprint status
router.patch(
  '/:id/status',
  validateParams({
    id: { required: true, type: 'string' }
  }),
  validateBody({
    status: { required: true, enum: ['PLANNED', 'ACTIVE', 'COMPLETED'] }
  }),
  sprintController.updateStatus
);

module.exports = router;
