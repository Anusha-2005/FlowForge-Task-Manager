import { apiRequest } from './api';

export const issueService = {
  getAssignedIssues: async () => {
    return apiRequest('/issues/assigned');
  },

  createIssue: async (issueData) => {
    return apiRequest('/issues', {
      method: 'POST',
      body: JSON.stringify(issueData)
    });
  },

  updateIssue: async (issueId, updateData) => {
    return apiRequest(`/issues/${issueId}`, {
      method: 'PATCH',
      body: JSON.stringify(updateData)
    });
  },

  updateStatus: async (issueId, status) => {
    return apiRequest(`/issues/${issueId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
  },

  reorderIssues: async (issuesList) => {
    return apiRequest('/issues/reorder', {
      method: 'PATCH',
      body: JSON.stringify({ issues: issuesList })
    });
  },

  deleteIssue: async (issueId) => {
    return apiRequest(`/issues/${issueId}`, {
      method: 'DELETE'
    });
  },

  getComments: async (issueId) => {
    return apiRequest(`/issues/${issueId}/comments`);
  },

  addComment: async (issueId, content) => {
    return apiRequest(`/issues/${issueId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content })
    });
  }
};

