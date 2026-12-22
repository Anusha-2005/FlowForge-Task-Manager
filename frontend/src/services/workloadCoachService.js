import { apiRequest } from './api';

export const workloadCoachService = {
  getRecommendations: async () => apiRequest('/workload/recommendations')
};
