const express = require('express');
const authMiddleware = require('../middleware/auth');
const validate = require('../middleware/validate');
const settingsController = require('../controllers/settingsController');

const router = express.Router();

router.use(authMiddleware);

router.get('/profile', settingsController.getProfile);
router.put('/profile', validate(settingsController.settingsValidators.updateProfile), settingsController.updateProfile);
router.put('/password', validate(settingsController.settingsValidators.changePassword), settingsController.changePassword);

module.exports = router;