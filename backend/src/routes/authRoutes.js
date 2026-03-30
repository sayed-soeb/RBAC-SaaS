const express = require('express');
const authMiddleware = require('../middleware/auth');
const validate = require('../middleware/validate');
const authController = require('../controllers/authController');

const router = express.Router();

router.post('/register', validate(authController.authValidators.register), authController.register);
router.post('/login', validate(authController.authValidators.login), authController.login);
router.post('/refresh', validate(authController.authValidators.refresh), authController.refresh);
router.get('/me', authMiddleware, authController.me);
router.post('/logout', authMiddleware, authController.logout);

module.exports = router;