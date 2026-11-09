const projectService = require('../services/projectService');
const asyncHandler = require('../utils/asyncHandler');

const projectController = {
  getProjects: asyncHandler(async (req, res) => {
    const projects = await projectService.getAllProjectsWithAnalytics();
    res.status(200).json(projects);
  }),

  getProject: asyncHandler(async (req, res) => {
    const { id } = req.params;
    const project = await projectService.getProjectDetails(id);
    res.status(200).json(project);
  }),

  createProject: asyncHandler(async (req, res) => {
    const { name, key, description, organizationId } = req.body;
    const newProject = await projectService.createProject({
      name,
      key,
      description,
      organizationId
    });
    res.status(201).json(newProject);
  }),

  deleteProject: asyncHandler(async (req, res) => {
    const { id } = req.params;
    const result = await projectService.deleteProject(id);
    res.status(200).json(result);
  })
};

module.exports = projectController;

