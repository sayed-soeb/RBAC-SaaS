const { query } = require('express-validator');
const AuditLog = require('../models/AuditLog');
const asyncHandler = require('../utils/asyncHandler');
const { buildPaginationMeta } = require('../utils/pagination');

const auditLogValidators = {
  list: [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('search').optional().isString(),
  ],
};

const listAuditLogs = asyncHandler(async (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);
  const search = req.query.search?.trim();

  const filter = {};

  if (search) {
    filter.$or = [
      { action: { $regex: search, $options: 'i' } },
      { entityType: { $regex: search, $options: 'i' } },
      { userAgent: { $regex: search, $options: 'i' } },
    ];
  }

  const [logs, total] = await Promise.all([
    AuditLog.find(filter)
      .populate('actor', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    AuditLog.countDocuments(filter),
  ]);

  res.json({
    data: logs,
    pagination: buildPaginationMeta(page, limit, total),
  });
});

module.exports = {
  auditLogValidators,
  listAuditLogs,
};