const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');
const AppError = require('../utils/AppError');
const { JWT_SECRET } = require('../middleware/auth');

const authService = {
  getMe: async (userId) => {
    const user = await userModel.findById(userId);
    if (!user) {
      throw new AppError('User profile not found.', 404);
    }
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      imageUrl: user.imageUrl
    };
  },

  register: async ({ name, email, password }) => {
    const existing = await userModel.findByEmail(email);
    if (existing) {
      throw new AppError('An account with this email address already exists.', 409);
    }

    const id = 'user_' + Date.now();
    const defaultAvatar = 'https://avatar.iran.liara.run/public/girl';

    const user = await userModel.create({
      id,
      name,
      email,
      imageUrl: defaultAvatar,
      password
    });

    const token = jwt.sign(
      { id: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        imageUrl: user.imageUrl
      }
    };
  },

  login: async ({ email, password }) => {
    const user = await userModel.findByEmail(email);
    if (!user || user.password !== password) {
      throw new AppError('Invalid email or password.', 401);
    }

    const token = jwt.sign(
      { id: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        imageUrl: user.imageUrl
      }
    };
  }
};

module.exports = authService;

