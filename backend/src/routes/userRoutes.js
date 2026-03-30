const express = require('express');
const authMiddleware = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const userController = require('../controllers/userController');

const router = express.Router();

router.use(authMiddleware);

router.get('/', authorize('user:view'), validate(userController.userValidators.list), userController.listUsers);
router.post('/', authorize('user:create'), validate(userController.userValidators.create), userController.createUser);
router.put('/:id', authorize('user:edit'), validate(userController.userValidators.update), userController.updateUser);
router.delete('/:id', authorize('user:delete'), validate(userController.userValidators.remove), userController.deleteUser);

module.exports = router;