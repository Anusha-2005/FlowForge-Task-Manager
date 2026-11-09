import { apiRequest } from './api';

export const sprintService = {
  createSprint: async ({ name, startDate, endDate, projectId }) => {
    return apiRequest('/sprints', {
      method: 'POST',
      body: JSON.stringify({ name, startDate, endDate, projectId })
    });
  },

  updateStatus: async (sprintId, status) => {
    return apiRequest(`/sprints/${sprintId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
  }
};

