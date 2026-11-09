const userService = require('../services/userService');
const asyncHandler = require('../utils/asyncHandler');

const userController = {
  getUsers: asyncHandler(async (req, res) => {
    const users = await userService.getAllUsers();
    res.status(200).json(users);
  }),

  updateProfile: asyncHandler(async (req, res) => {
    const { name, imageUrl, password } = req.body;
    const user = await userService.updateProfile(req.user.id, {
      name,
      imageUrl,
      password
    });
    res.status(200).json({ user });
  }),

  updateUserRole: asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { role } = req.body;
    const user = await userService.updateRole(id, role);
    res.status(200).json({ user });
  })
};

module.exports = userController;
