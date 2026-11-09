const userModel = require('../models/userModel');
const AppError = require('../utils/AppError');
const { hashPassword } = require('../utils/password');

const userService = {
  getAllUsers: async () => {
    return userModel.findAll();
  },

  updateProfile: async (userId, { name, imageUrl, password }) => {
    const user = await userModel.findById(userId);
    if (!user) {
      throw new AppError('User not found.', 404);
    }

    let hashedPassword = undefined;
    if (password && typeof password === 'string' && password.trim().length > 0) {
      if (password.length < 6) {
        throw new AppError('Password must be at least 6 characters long.', 400);
      }
      hashedPassword = await hashPassword(password);
    }

    const updated = await userModel.updateProfile(userId, {
      name: name.trim(),
      imageUrl: imageUrl || null,
      password: hashedPassword
    });

    return {
      id: updated.id,
      name: updated.name,
      email: updated.email,
      imageUrl: updated.imageUrl,
      role: updated.role || 'MEMBER'
    };
  },

  updateRole: async (userId, role) => {
    const user = await userModel.findById(userId);
    if (!user) {
      throw new AppError('User not found.', 404);
    }

    const updated = await userModel.updateRole(userId, role);
    return {
      id: updated.id,
      name: updated.name,
      email: updated.email,
      imageUrl: updated.imageUrl,
      role: updated.role
    };
  }
};

module.exports = userService;
