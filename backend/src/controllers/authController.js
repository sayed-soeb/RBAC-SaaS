const { body } = require('express-validator');
const Permission = require('../models/Permission');
const RefreshToken = require('../models/RefreshToken');
const Role = require('../models/Role');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const { createAuditLog } = require('../utils/audit');
const {
  signAccessToken,
  buildRefreshTokenPayload,
  signRefreshToken,
  verifyRefreshToken,
} = require('../utils/token');

const authValidators = {
  register: [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters long'),
  ],
  login: [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  refresh: [body('refreshToken').notEmpty().withMessage('Refresh token is required')],
};

const buildAuthResponse = async user => {
  const populatedUser = await User.findById(user._id)
    .populate({ path: 'role', populate: { path: 'permissions' } })
    .lean();

  const accessToken = signAccessToken(populatedUser);
  const refreshPayload = buildRefreshTokenPayload(populatedUser);
  const refreshToken = signRefreshToken(refreshPayload);
  const refreshTokenExpiry = verifyRefreshToken(refreshToken).exp * 1000;

  await RefreshToken.create({
    user: populatedUser._id,
    tokenId: refreshPayload.tokenId,
    expiresAt: new Date(refreshTokenExpiry),
  });

  return {
    accessToken,
    refreshToken,
    user: populatedUser,
  };
};

const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new ApiError(409, 'A user with this email already exists');
  }

  const fallbackPermissions = [
    { name: 'dashboard:view', description: 'View dashboard' },
    { name: 'settings:view', description: 'View settings' },
    { name: 'settings:edit', description: 'Update profile and password' },
  ];

  await Permission.insertMany(fallbackPermissions, { ordered: false }).catch(() => null);

  const permissionIds = await Permission.find({ name: { $in: fallbackPermissions.map(item => item.name) } }).select('_id');

  let userRole = await Role.findOne({ name: 'User' });
  if (!userRole) {
    userRole = await Role.create({
      name: 'User',
      description: 'Standard end user',
      permissions: permissionIds.map(permission => permission._id),
    });
  }

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    role: userRole._id,
  });

  const authPayload = await buildAuthResponse(user);

  await createAuditLog({
    actor: user._id,
    action: 'auth.register',
    entityType: 'User',
    entityId: user._id.toString(),
    meta: { email: user.email },
    req,
  });

  res.status(201).json(authPayload);
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() })
    .select('+password')
    .populate({
      path: 'role',
      populate: { path: 'permissions' },
    });

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account is inactive');
  }

  user.lastLoginAt = new Date();
  await user.save();

  const authPayload = await buildAuthResponse(user);

  await createAuditLog({
    actor: user._id,
    action: 'auth.login',
    entityType: 'User',
    entityId: user._id.toString(),
    meta: { email: user.email },
    req,
  });

  res.json(authPayload);
});

const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  const payload = verifyRefreshToken(refreshToken);

  const storedToken = await RefreshToken.findOne({ tokenId: payload.tokenId });
  if (!storedToken) {
    throw new ApiError(401, 'Refresh token has been revoked');
  }

  await RefreshToken.deleteOne({ _id: storedToken._id });

  const user = await User.findById(payload.sub).populate({
    path: 'role',
    populate: { path: 'permissions' },
  });

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const authPayload = await buildAuthResponse(user);
  res.json(authPayload);
});

const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate({ path: 'role', populate: { path: 'permissions' } })
    .lean();

  res.json({ user });
});

const logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  if (refreshToken) {
    const payload = verifyRefreshToken(refreshToken);
    await RefreshToken.deleteOne({ tokenId: payload.tokenId });
  }

  await createAuditLog({
    actor: req.user?._id || null,
    action: 'auth.logout',
    entityType: 'User',
    entityId: req.user?._id?.toString() || null,
    req,
  });

  res.json({ message: 'Logged out successfully' });
});

module.exports = {
  authValidators,
  register,
  login,
  refresh,
  me,
  logout,
};