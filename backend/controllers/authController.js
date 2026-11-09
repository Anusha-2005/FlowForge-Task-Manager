const authService = require('../services/authService');
const asyncHandler = require('../utils/asyncHandler');

const authController = {
  getMe: asyncHandler(async (req, res) => {
    const user = await authService.getMe(req.user.id);
    res.status(200).json({ user });
  }),

  register: asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;
    const result = await authService.register({ name, email, password });
    res.status(201).json(result);
  }),

  login: asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const result = await authService.login({ email, password });
    res.status(200).json(result);
  })
};

module.exports = authController;

