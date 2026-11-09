const projectModel = require('../models/projectModel');
const sprintModel = require('../models/sprintModel');
const issueModel = require('../models/issueModel');
const AppError = require('../utils/AppError');

const projectService = {
  getAllProjectsWithAnalytics: async () => {
    const projects = await projectModel.findAll();

    const enriched = await Promise.all(
      projects.map(async (project) => {
        const { stats, sprints } = await projectModel.getStats(project.id);
        return {
          ...project,
          stats,
          sprints
        };
      })
    );

    return enriched;
  },

  getProjectDetails: async (projectId) => {
    const project = await projectModel.findById(projectId);
    if (!project) {
      throw new AppError('Project not found.', 404);
    }

    const [sprints, issues] = await Promise.all([
      sprintModel.findByProject(projectId),
      issueModel.findByProject(projectId)
    ]);

    return {
      ...project,
      sprints,
      issues
    };
  },

  createProject: async ({ name, key, description, organizationId }) => {
    const orgId = organizationId || 'org_default';
    const projectKey = key.trim().toUpperCase();

    const existing = await projectModel.findByKeyAndOrg(orgId, projectKey);
    if (existing) {
      throw new AppError(`A project with key "${projectKey}" already exists in this organization.`, 409);
    }

    const id = 'proj_' + Date.now();
    return projectModel.create({
      id,
      name: name.trim(),
      key: projectKey,
      description: description ? description.trim() : null,
      organizationId: orgId
    });
  },

  deleteProject: async (projectId) => {
    const exists = await projectModel.findById(projectId);
    if (!exists) {
      throw new AppError('Project not found.', 404);
    }

    const deleted = await projectModel.delete(projectId);
    if (!deleted) {
      throw new AppError('Failed to delete project.', 500);
    }

    return { message: 'Project deleted successfully' };
  }
};

module.exports = projectService;

