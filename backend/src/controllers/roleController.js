const { body, param, query } = require('express-validator');
const Permission = require('../models/Permission');
const Role = require('../models/Role');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const { createAuditLog } = require('../utils/audit');
const { buildPaginationMeta } = require('../utils/pagination');

const roleValidators = {
  list: [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
  ],
  create: [
    body('name').trim().notEmpty().withMessage('Role name is required'),
    body('description').optional().trim(),
    body('permissions').isArray().withMessage('Permissions must be an array'),
    body('permissions.*').isMongoId().withMessage('Permission ids must be valid'),
  ],
  update: [
    param('id').isMongoId().withMessage('Valid role id is required'),
    body('name').optional().trim().notEmpty(),
    body('permissions').optional().isArray(),
    body('permissions.*').optional().isMongoId(),
  ],
  remove: [param('id').isMongoId().withMessage('Valid role id is required')],
};

const listRoles = asyncHandler(async (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);
  const search = req.query.search?.trim();
  const filter = search ? { name: { $regex: search, $options: 'i' } } : {};

  const [roles, total] = await Promise.all([
    Role.find(filter)
      .populate('permissions')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Role.countDocuments(filter),
  ]);

  res.json({ data: roles, pagination: buildPaginationMeta(page, limit, total) });
});

const createRole = asyncHandler(async (req, res) => {
  const { name, description = '', permissions } = req.body;
  const permissionCount = await Permission.countDocuments({ _id: { $in: permissions } });

  if (permissionCount !== permissions.length) {
    throw new ApiError(400, 'One or more permissions are invalid');
  }

  const role = await Role.create({ name, description, permissions });
  const createdRole = await Role.findById(role._id).populate('permissions').lean();

  await createAuditLog({
    actor: req.user._id,
    action: 'role.create',
    entityType: 'Role',
    entityId: role._id.toString(),
    meta: { name },
    req,
  });

  res.status(201).json(createdRole);
});

const updateRole = asyncHandler(async (req, res) => {
  const role = await Role.findById(req.params.id);
  if (!role) {
    throw new ApiError(404, 'Role not found');
  }

  const { name, description, permissions } = req.body;

  if (permissions) {
    const permissionCount = await Permission.countDocuments({ _id: { $in: permissions } });
    if (permissionCount !== permissions.length) {
      throw new ApiError(400, 'One or more permissions are invalid');
    }
    role.permissions = permissions;
  }

  if (name !== undefined) role.name = name;
  if (description !== undefined) role.description = description;
  await role.save();

  const updatedRole = await Role.findById(role._id).populate('permissions').lean();

  await createAuditLog({
    actor: req.user._id,
    action: 'role.update',
    entityType: 'Role',
    entityId: role._id.toString(),
    meta: { name: role.name },
    req,
  });

  res.json(updatedRole);
});

const deleteRole = asyncHandler(async (req, res) => {
  const role = await Role.findById(req.params.id);
  if (!role) {
    throw new ApiError(404, 'Role not found');
  }

  const usersAssigned = await User.exists({ role: role._id });
  if (usersAssigned) {
    throw new ApiError(400, 'Role is assigned to one or more users and cannot be deleted');
  }

  await Role.deleteOne({ _id: role._id });

  await createAuditLog({
    actor: req.user._id,
    action: 'role.delete',
    entityType: 'Role',
    entityId: role._id.toString(),
    meta: { name: role.name },
    req,
  });

  res.json({ message: 'Role deleted successfully' });
});

module.exports = {
  roleValidators,
  listRoles,
  createRole,
  updateRole,
  deleteRole,
};