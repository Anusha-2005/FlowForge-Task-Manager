import { apiRequest } from './api';

export const userService = {
  getUsers: async () => {
    return apiRequest('/users');
  },

  updateProfile: async ({ name, imageUrl, password }) => {
    return apiRequest('/users/profile', {
      method: 'PUT',
      body: JSON.stringify({
        name,
        imageUrl,
        password: password || undefined
      })
    });
  }
};

