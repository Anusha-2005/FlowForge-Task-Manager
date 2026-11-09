import { apiRequest } from './api';

export const projectService = {
  getProjects: async () => {
    return apiRequest('/projects');
  },

  getProject: async (projectId) => {
    return apiRequest(`/projects/${projectId}`);
  },

  createProject: async ({ name, key, description }) => {
    return apiRequest('/projects', {
      method: 'POST',
      body: JSON.stringify({ name, key, description })
    });
  },

  deleteProject: async (projectId) => {
    return apiRequest(`/projects/${projectId}`, {
      method: 'DELETE'
    });
  }
};

