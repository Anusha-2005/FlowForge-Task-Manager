const issueService = require('../services/issueService');
const asyncHandler = require('../utils/asyncHandler');

const issueController = {
  getAssignedIssues: asyncHandler(async (req, res) => {
    const issues = await issueService.getAssignedUnresolved(req.user.id);
    res.status(200).json(issues);
  }),

  createIssue: asyncHandler(async (req, res) => {
    const io = req.app.get('io');
    const issue = await issueService.createIssue(req.body, req.user.id, io);
    res.status(201).json(issue);
  }),

  reorderIssues: asyncHandler(async (req, res) => {
    const { issues } = req.body;
    const io = req.app.get('io');
    const result = await issueService.reorderBulk(issues, io);
    res.status(200).json(result);
  }),

  updateIssue: asyncHandler(async (req, res) => {
    const { id } = req.params;
    const io = req.app.get('io');
    const updated = await issueService.updateIssue(id, req.body, req.user.id, io);
    res.status(200).json(updated);
  }),

  deleteIssue: asyncHandler(async (req, res) => {
    const { id } = req.params;
    const io = req.app.get('io');
    const result = await issueService.deleteIssue(id, io);
    res.status(200).json(result);
  }),

  getComments: asyncHandler(async (req, res) => {
    const { issueId } = req.params;
    const comments = await issueService.getComments(issueId);
    res.status(200).json(comments);
  }),

  addComment: asyncHandler(async (req, res) => {
    const { issueId } = req.params;
    const { content } = req.body;
    const io = req.app.get('io');
    const comment = await issueService.addComment(issueId, content, req.user.id, io);
    res.status(201).json(comment);
  })
};

module.exports = issueController;

