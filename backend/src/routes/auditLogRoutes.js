const express = require('express');
const authMiddleware = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const auditLogController = require('../controllers/auditLogController');

const router = express.Router();

router.use(authMiddleware);

router.get(
  '/',
  authorize('audit:view'),
  validate(auditLogController.auditLogValidators.list),
  auditLogController.listAuditLogs
);

module.exports = router;