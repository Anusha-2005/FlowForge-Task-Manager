const sprintModel = require('../models/sprintModel');
const projectModel = require('../models/projectModel');
const notificationModel = require('../models/notificationModel');
const AppError = require('../utils/AppError');

const sprintService = {
  createSprint: async ({ name, startDate, endDate, projectId }) => {
    const project = await projectModel.findById(projectId);
    if (!project) {
      throw new AppError('Project not found.', 404);
    }

    const trimmedName = name.trim();
    const existing = await sprintModel.findByNameAndProject(projectId, trimmedName);
    if (existing) {
      throw new AppError(`A phase named "${trimmedName}" already exists in this project.`, 409);
    }

    const id = 'sprint_' + Date.now();
    return sprintModel.create({
      id,
      name: trimmedName,
      startDate,
      endDate,
      projectId
    });
  },

  updateStatus: async (sprintId, status, currentUserId, io) => {
    const sprint = await sprintModel.findById(sprintId);
    if (!sprint) {
      throw new AppError('Sprint not found.', 404);
    }

    const updated = await sprintModel.updateStatus(sprintId, status);

    // Broadcast project update
    if (io) {
      io.to(sprint.projectId).emit('board-updated', { projectId: sprint.projectId });
    }

    // Trigger notifications for active or completed status
    if (status === 'ACTIVE' || status === 'COMPLETED') {
      const assignees = await sprintModel.getAssigneesInSprint(sprintId);
      const action = status === 'ACTIVE' ? 'started' : 'completed';
      const msg = `Sprint "${sprint.name}" has been ${action}!`;

      for (const row of assignees) {
        if (row.assigneeId && row.assigneeId !== currentUserId) {
          const notifId = `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
          await notificationModel.create({
            id: notifId,
            message: msg,
            userId: row.assigneeId
          });
          if (io) {
            io.emit(`notification-${row.assigneeId}`, { message: msg });
          }
        }
      }
    }

    return updated;
  }
};

module.exports = sprintService;

