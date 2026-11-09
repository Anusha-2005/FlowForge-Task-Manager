const express = require('express');
const router = express.Router();
const issueController = require('../controllers/issueController');
const { authenticate } = require('../middleware/auth');
const { validateBody, validateParams } = require('../middleware/validate');

// All issue routes require authentication
router.use(authenticate);

// GET /api/issues/assigned - Assigned unresolved tasks for logged-in user
router.get('/assigned', issueController.getAssignedIssues);

// POST /api/issues - Create task
router.post(
  '/',
  validateBody({
    title: { required: true, type: 'string', minLength: 1 },
    status: { required: true, enum: ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'] },
    priority: { required: true, enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] },
    projectId: { required: true, type: 'string' }
  }),
  issueController.createIssue
);

// PATCH /api/issues/reorder - Bulk reorder
router.patch(
  '/reorder',
  validateBody({
    issues: { required: true, type: 'array' }
  }),
  issueController.reorderIssues
);

// PATCH /api/issues/:id - Update task details
router.patch(
  '/:id',
  validateParams({
    id: { required: true, type: 'string' }
  }),
  issueController.updateIssue
);

// DELETE /api/issues/:id - Delete task
router.delete(
  '/:id',
  validateParams({
    id: { required: true, type: 'string' }
  }),
  issueController.deleteIssue
);

// GET /api/issues/:issueId/comments - Get comments for an issue
router.get(
  '/:issueId/comments',
  validateParams({
    issueId: { required: true, type: 'string' }
  }),
  issueController.getComments
);

// POST /api/issues/:issueId/comments - Add comment to an issue
router.post(
  '/:issueId/comments',
  validateParams({
    issueId: { required: true, type: 'string' }
  }),
  validateBody({
    content: { required: true, type: 'string', minLength: 1 }
  }),
  issueController.addComment
);

module.exports = router;
