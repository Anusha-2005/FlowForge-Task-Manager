const userModel = require('../models/userModel');
const AppError = require('../utils/AppError');

const userService = {
  getAllUsers: async () => {
    return userModel.findAll();
  },

  updateProfile: async (userId, { name, imageUrl, password }) => {
    const user = await userModel.findById(userId);
    if (!user) {
      throw new AppError('User not found.', 404);
    }

    const updated = await userModel.updateProfile(userId, {
      name: name.trim(),
      imageUrl: imageUrl || null,
      password: password || undefined
    });

    return {
      id: updated.id,
      name: updated.name,
      email: updated.email,
      imageUrl: updated.imageUrl
    };
  }
};

module.exports = userService;

