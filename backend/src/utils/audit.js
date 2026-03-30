const AuditLog = require('../models/AuditLog');

const createAuditLog = async ({ actor, action, entityType, entityId, meta = {}, req }) => {
  await AuditLog.create({
    actor,
    action,
    entityType,
    entityId,
    meta,
    ipAddress: req.ip,
    userAgent: req.get('user-agent') || 'unknown',
  });
};

module.exports = { createAuditLog };