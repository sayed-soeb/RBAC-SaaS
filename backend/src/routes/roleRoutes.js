const express = require('express');
const authMiddleware = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const roleController = require('../controllers/roleController');

const router = express.Router();

router.use(authMiddleware);

router.get('/', authorize('role:view'), validate(roleController.roleValidators.list), roleController.listRoles);
router.post('/', authorize('role:create'), validate(roleController.roleValidators.create), roleController.createRole);
router.put('/:id', authorize('role:edit'), validate(roleController.roleValidators.update), roleController.updateRole);
router.delete('/:id', authorize('role:delete'), validate(roleController.roleValidators.remove), roleController.deleteRole);

module.exports = router;