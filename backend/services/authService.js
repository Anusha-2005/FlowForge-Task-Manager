const userModel = require('../models/userModel');
const AppError = require('../utils/AppError');
const { hashPassword, comparePassword } = require('../utils/password');
const { jwt, JWT_SECRET, JWT_EXPIRES_IN } = require('../middleware/auth');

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
      imageUrl: user.imageUrl,
      role: user.role || 'MEMBER'
    };
  },

  register: async ({ name, email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await userModel.findByEmail(normalizedEmail);
    if (existing) {
      throw new AppError('An account with this email address already exists.', 409);
    }

    const id = 'user_' + Date.now();
    const defaultAvatar = 'https://avatar.iran.liara.run/public/girl';
    const hashedPassword = await hashPassword(password);

    const user = await userModel.create({
      id,
      name: name.trim(),
      email: normalizedEmail,
      imageUrl: defaultAvatar,
      password: hashedPassword,
      role: 'MEMBER'
    });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        imageUrl: user.imageUrl,
        role: user.role
      }
    };
  },

  login: async ({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await userModel.findByEmail(normalizedEmail);

    if (!user) {
      throw new AppError('Invalid email or password.', 401);
    }

    const isValid = await comparePassword(password, user.password);
    if (!isValid) {
      throw new AppError('Invalid email or password.', 401);
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role || 'MEMBER' },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        imageUrl: user.imageUrl,
        role: user.role || 'MEMBER'
      }
    };
  }
};

module.exports = authService;
