const { body, param, query } = require('express-validator');
const Permission = require('../models/Permission');
const Role = require('../models/Role');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const { createAuditLog } = require('../utils/audit');
const { buildPaginationMeta } = require('../utils/pagination');

const permissionValidators = {
  list: [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
  ],
  create: [
    body('name').trim().notEmpty().withMessage('Permission name is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
  ],
  update: [
    param('id').isMongoId().withMessage('Valid permission id is required'),
    body('name').optional().trim().notEmpty(),
    body('description').optional().trim().notEmpty(),
  ],
  remove: [param('id').isMongoId().withMessage('Valid permission id is required')],
};

const listPermissions = asyncHandler(async (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);
  const search = req.query.search?.trim();
  const filter = search
    ? {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
        ],
      }
    : {};

  const [permissions, total] = await Promise.all([
    Permission.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Permission.countDocuments(filter),
  ]);

  res.json({ data: permissions, pagination: buildPaginationMeta(page, limit, total) });
});

const createPermission = asyncHandler(async (req, res) => {
  const permission = await Permission.create(req.body);

  await createAuditLog({
    actor: req.user._id,
    action: 'permission.create',
    entityType: 'Permission',
    entityId: permission._id.toString(),
    meta: { name: permission.name },
    req,
  });

  res.status(201).json(permission);
});

const updatePermission = asyncHandler(async (req, res) => {
  const permission = await Permission.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!permission) {
    throw new ApiError(404, 'Permission not found');
  }

  await createAuditLog({
    actor: req.user._id,
    action: 'permission.update',
    entityType: 'Permission',
    entityId: permission._id.toString(),
    meta: { name: permission.name },
    req,
  });

  res.json(permission);
});

const deletePermission = asyncHandler(async (req, res) => {
  const permission = await Permission.findById(req.params.id);
  if (!permission) {
    throw new ApiError(404, 'Permission not found');
  }

  const roleUsingPermission = await Role.exists({ permissions: permission._id });
  if (roleUsingPermission) {
    throw new ApiError(400, 'Permission is assigned to one or more roles and cannot be deleted');
  }

  await Permission.deleteOne({ _id: permission._id });

  await createAuditLog({
    actor: req.user._id,
    action: 'permission.delete',
    entityType: 'Permission',
    entityId: permission._id.toString(),
    meta: { name: permission.name },
    req,
  });

  res.json({ message: 'Permission deleted successfully' });
});

module.exports = {
  permissionValidators,
  listPermissions,
  createPermission,
  updatePermission,
  deletePermission,
};