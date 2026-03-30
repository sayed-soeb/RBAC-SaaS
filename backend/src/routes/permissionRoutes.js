const express = require('express');
const authMiddleware = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const permissionController = require('../controllers/permissionController');

const router = express.Router();

router.use(authMiddleware);

router.get('/', authorize('permission:view'), validate(permissionController.permissionValidators.list), permissionController.listPermissions);
router.post('/', authorize('permission:create'), validate(permissionController.permissionValidators.create), permissionController.createPermission);
router.put('/:id', authorize('permission:edit'), validate(permissionController.permissionValidators.update), permissionController.updatePermission);
router.delete('/:id', authorize('permission:delete'), validate(permissionController.permissionValidators.remove), permissionController.deletePermission);

module.exports = router;