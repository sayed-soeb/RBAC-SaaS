const { body } = require('express-validator');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { createAuditLog } = require('../utils/audit');
const ApiError = require('../utils/apiError');

const settingsValidators = {
  updateProfile: [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
  ],
  changePassword: [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters'),
  ],
};

const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate({ path: 'role', populate: { path: 'permissions' } })
    .lean();
  res.json(user);
});

const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.name = req.body.name;
  user.email = req.body.email.toLowerCase();
  await user.save();

  const updatedUser = await User.findById(user._id)
    .populate({ path: 'role', populate: { path: 'permissions' } })
    .lean();

  await createAuditLog({
    actor: req.user._id,
    action: 'settings.profile.update',
    entityType: 'User',
    entityId: user._id.toString(),
    meta: { email: user.email },
    req,
  });

  res.json(updatedUser);
});

const changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.comparePassword(req.body.currentPassword))) {
    throw new ApiError(400, 'Current password is incorrect');
  }

  user.password = req.body.newPassword;
  await user.save();

  await createAuditLog({
    actor: req.user._id,
    action: 'settings.password.change',
    entityType: 'User',
    entityId: user._id.toString(),
    req,
  });

  res.json({ message: 'Password updated successfully' });
});

module.exports = {
  settingsValidators,
  getProfile,
  updateProfile,
  changePassword,
};