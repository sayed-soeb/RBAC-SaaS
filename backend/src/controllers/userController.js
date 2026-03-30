const { body, param, query } = require('express-validator');
const Role = require('../models/Role');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const { createAuditLog } = require('../utils/audit');
const { buildPaginationMeta } = require('../utils/pagination');

const userValidators = {
  list: [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
  ],
  create: [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    body('role').isMongoId().withMessage('Role is required'),
  ],
  update: [
    param('id').isMongoId().withMessage('Valid user id is required'),
    body('name').optional().trim().notEmpty(),
    body('email').optional().isEmail(),
    body('password').optional().isLength({ min: 8 }),
    body('role').optional().isMongoId(),
    body('isActive').optional().isBoolean(),
  ],
  remove: [param('id').isMongoId().withMessage('Valid user id is required')],
};

const listUsers = asyncHandler(async (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);
  const search = req.query.search?.trim();
  const role = req.query.role?.trim();

  const filter = {};
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  if (role) {
    const matchingRole = await Role.findOne({ name: role }).select('_id');
    filter.role = matchingRole?._id || null;
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .populate({ path: 'role', populate: { path: 'permissions' } })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  res.json({
    data: users,
    pagination: buildPaginationMeta(page, limit, total),
  });
});

const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, isActive = true } = req.body;

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new ApiError(409, 'A user with this email already exists');
  }

  const roleExists = await Role.exists({ _id: role });
  if (!roleExists) {
    throw new ApiError(400, 'Selected role does not exist');
  }

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    role,
    isActive,
  });

  const createdUser = await User.findById(user._id)
    .populate({ path: 'role', populate: { path: 'permissions' } })
    .lean();

  await createAuditLog({
    actor: req.user._id,
    action: 'user.create',
    entityType: 'User',
    entityId: user._id.toString(),
    meta: { email: user.email },
    req,
  });

  res.status(201).json(createdUser);
});

const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const { name, email, password, role, isActive } = req.body;

  if (role) {
    const roleExists = await Role.exists({ _id: role });
    if (!roleExists) {
      throw new ApiError(400, 'Selected role does not exist');
    }
  }

  if (name !== undefined) user.name = name;
  if (email !== undefined) user.email = email.toLowerCase();
  if (password !== undefined) user.password = password;
  if (role !== undefined) user.role = role;
  if (isActive !== undefined) user.isActive = isActive;

  await user.save();

  const updatedUser = await User.findById(user._id)
    .populate({ path: 'role', populate: { path: 'permissions' } })
    .lean();

  await createAuditLog({
    actor: req.user._id,
    action: 'user.update',
    entityType: 'User',
    entityId: user._id.toString(),
    meta: { email: user.email },
    req,
  });

  res.json(updatedUser);
});

const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  await User.deleteOne({ _id: user._id });

  await createAuditLog({
    actor: req.user._id,
    action: 'user.delete',
    entityType: 'User',
    entityId: user._id.toString(),
    meta: { email: user.email },
    req,
  });

  res.json({ message: 'User deleted successfully' });
});

module.exports = {
  userValidators,
  listUsers,
  createUser,
  updateUser,
  deleteUser,
};