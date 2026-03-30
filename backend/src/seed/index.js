const env = require('../config/env');
const connectDatabase = require('../config/db');
const Permission = require('../models/Permission');
const Role = require('../models/Role');
const User = require('../models/User');

const permissions = [
  ['dashboard:view', 'View dashboard analytics'],
  ['user:view', 'View users'],
  ['user:create', 'Create users'],
  ['user:edit', 'Edit users'],
  ['user:delete', 'Delete users'],
  ['role:view', 'View roles'],
  ['role:create', 'Create roles'],
  ['role:edit', 'Edit roles'],
  ['role:delete', 'Delete roles'],
  ['permission:view', 'View permissions'],
  ['permission:create', 'Create permissions'],
  ['permission:edit', 'Edit permissions'],
  ['permission:delete', 'Delete permissions'],
  ['audit:view', 'View audit logs'],
  ['settings:view', 'View profile settings'],
  ['settings:edit', 'Edit profile settings'],
];

const seed = async () => {
  await connectDatabase(env.mongoUri);

  for (const [name, description] of permissions) {
    await Permission.updateOne({ name }, { name, description }, { upsert: true });
  }

  const permissionDocs = await Permission.find();
  const permissionMap = Object.fromEntries(permissionDocs.map(permission => [permission.name, permission._id]));

  const roleDefinitions = [
    {
      name: 'Admin',
      description: 'Full platform control',
      permissions: permissionDocs.map(permission => permission._id),
    },
    {
      name: 'Manager',
      description: 'Operational manager access',
      permissions: [
        permissionMap['dashboard:view'],
        permissionMap['user:view'],
        permissionMap['user:create'],
        permissionMap['user:edit'],
        permissionMap['role:view'],
        permissionMap['permission:view'],
        permissionMap['audit:view'],
        permissionMap['settings:view'],
        permissionMap['settings:edit'],
      ],
    },
    {
      name: 'User',
      description: 'Basic end-user access',
      permissions: [
        permissionMap['dashboard:view'],
        permissionMap['settings:view'],
        permissionMap['settings:edit'],
      ],
    },
  ];

  for (const roleDefinition of roleDefinitions) {
    await Role.updateOne(
      { name: roleDefinition.name },
      roleDefinition,
      { upsert: true }
    );
  }

  const adminRole = await Role.findOne({ name: 'Admin' });
  const existingAdmin = await User.findOne({ email: env.adminEmail.toLowerCase() });

  if (!existingAdmin) {
    await User.create({
      name: 'System Admin',
      email: env.adminEmail.toLowerCase(),
      password: env.adminPassword,
      role: adminRole._id,
    });
  } else {
    existingAdmin.name = 'System Admin';
    existingAdmin.role = adminRole._id;
    existingAdmin.isActive = true;
    existingAdmin.password = env.adminPassword;
    await existingAdmin.save();
  }

  console.log('Seed completed successfully');
  process.exit(0);
};

seed().catch(error => {
  console.error('Seed failed', error);
  process.exit(1);
});