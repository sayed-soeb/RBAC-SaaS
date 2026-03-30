const express = require('express');
const authMiddleware = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const { getDashboardStats } = require('../controllers/dashboardController');

const router = express.Router();

router.get('/stats', authMiddleware, authorize('dashboard:view'), getDashboardStats);

module.exports = router;