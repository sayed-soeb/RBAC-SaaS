const User = require('../models/User');
const Role = require('../models/Role');
const Permission = require('../models/Permission');
const asyncHandler = require('../utils/asyncHandler');

const getDashboardStats = asyncHandler(async (_req, res) => {
  const [userCount, roleCount, permissionCount, activeUsers] = await Promise.all([
    User.countDocuments(),
    Role.countDocuments(),
    Permission.countDocuments(),
    User.countDocuments({ isActive: true }),
  ]);

  res.json({
    cards: [
      { label: 'Users', value: userCount, trend: '+12%', icon: 'group' },
      { label: 'Roles', value: roleCount, trend: '+4%', icon: 'shield' },
      { label: 'Permissions', value: permissionCount, trend: '+18%', icon: 'key' },
      { label: 'Active Users', value: activeUsers, trend: '+6%', icon: 'bolt' },
    ],
  });
});

module.exports = { getDashboardStats };