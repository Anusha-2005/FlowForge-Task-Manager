const sprintService = require('../services/sprintService');
const asyncHandler = require('../utils/asyncHandler');

const sprintController = {
  createSprint: asyncHandler(async (req, res) => {
    const { name, startDate, endDate, projectId } = req.body;
    const sprint = await sprintService.createSprint({
      name,
      startDate,
      endDate,
      projectId
    });
    res.status(201).json(sprint);
  }),

  updateStatus: asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const io = req.app.get('io');
    const updated = await sprintService.updateStatus(id, status, req.user.id, io);
    res.status(200).json(updated);
  })
};

module.exports = sprintController;

