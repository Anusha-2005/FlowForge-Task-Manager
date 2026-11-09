const issueModel = require('../models/issueModel');
const projectModel = require('../models/projectModel');
const notificationModel = require('../models/notificationModel');
const AppError = require('../utils/AppError');

const issueService = {
  getAssignedUnresolved: async (userId) => {
    return issueModel.findAssignedUnresolved(userId);
  },

  createIssue: async (data, reporterId, io) => {
    const { title, description, status, priority, assigneeId, projectId, sprintId, dueDate, estimatedEffort } = data;

    const project = await projectModel.findById(projectId);
    if (!project) {
      throw new AppError('Project not found.', 404);
    }

    const id = 'issue_' + Date.now();
    const order = await issueModel.getNextOrder(projectId, status);

    const issue = await issueModel.create({
      id,
      title: title.trim(),
      description: description ? description.trim() : null,
      status,
      order,
      priority,
      assigneeId: assigneeId || null,
      reporterId,
      projectId,
      sprintId: sprintId || null,
      dueDate: dueDate || null,
      estimatedEffort: estimatedEffort !== undefined ? parseInt(estimatedEffort, 10) : 1
    });

    if (io) {
      io.to(projectId).emit('board-updated', { projectId });
    }

    // Notify assignee if someone else assigned the issue
    if (assigneeId && assigneeId !== reporterId) {
      const notifId = 'notif_' + Date.now();
      const message = `You have been assigned to task: ${issue.title}`;
      await notificationModel.create({
        id: notifId,
        message,
        userId: assigneeId
      });
      if (io) {
        io.emit(`notification-${assigneeId}`, { message });
      }
    }

    return issue;
  },

  updateIssue: async (issueId, updateFields, currentUserId, io) => {
    const existing = await issueModel.findByIdWithUsers(issueId);
    if (!existing) {
      throw new AppError('Issue not found.', 404);
    }

    const previousAssignee = existing.assigneeId;
    const updated = await issueModel.update(issueId, updateFields);

    if (io) {
      io.to(updated.projectId).emit('board-updated', { projectId: updated.projectId });
    }

    // Notify new assignee if assignee changed
    if (
      updateFields.assigneeId &&
      updateFields.assigneeId !== previousAssignee &&
      updateFields.assigneeId !== currentUserId
    ) {
      const notifId = 'notif_' + Date.now();
      const message = `You have been assigned to task: ${updated.title}`;
      await notificationModel.create({
        id: notifId,
        message,
        userId: updateFields.assigneeId
      });
      if (io) {
        io.emit(`notification-${updateFields.assigneeId}`, { message });
      }
    }

    return updated;
  },

  reorderBulk: async (issuesList, io) => {
    if (!Array.isArray(issuesList) || issuesList.length === 0) {
      throw new AppError('A non-empty issues array is required for reordering.', 400);
    }

    await issueModel.reorderBulk(issuesList);

    // Broadcast update to project room
    const firstIssue = await issueModel.findByIdWithUsers(issuesList[0].id);
    if (firstIssue && io) {
      io.to(firstIssue.projectId).emit('board-updated', { projectId: firstIssue.projectId });
    }

    return { message: 'Issues reordered successfully' };
  },

  deleteIssue: async (issueId, io) => {
    const existing = await issueModel.findByIdWithUsers(issueId);
    if (!existing) {
      throw new AppError('Issue not found.', 404);
    }

    const projectId = existing.projectId;
    await issueModel.delete(issueId);

    if (io) {
      io.to(projectId).emit('board-updated', { projectId });
    }

    return { message: 'Issue deleted successfully' };
  },

  getComments: async (issueId) => {
    const existing = await issueModel.findByIdWithUsers(issueId);
    if (!existing) {
      throw new AppError('Issue not found.', 404);
    }
    return issueModel.findCommentsByIssue(issueId);
  },

  addComment: async (issueId, content, userId, io) => {
    const existing = await issueModel.findByIdWithUsers(issueId);
    if (!existing) {
      throw new AppError('Issue not found.', 404);
    }

    const id = 'comment_' + Date.now();
    const comment = await issueModel.addComment({
      id,
      content: content.trim(),
      issueId,
      userId
    });

    if (io) {
      io.to(existing.projectId).emit('issue-updated', {
        projectId: existing.projectId,
        issueId
      });
    }

    return comment;
  }
};

module.exports = issueService;

