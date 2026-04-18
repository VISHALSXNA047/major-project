const express = require('express');
const auth = require('../../common/middleware/auth.middleware');
const notificationController = require('./notification.controller');

const router = express.Router();

// Get personalized notification feed
router.get('/me', auth(), notificationController.getMyNotifications);

// Admin-only broadcast
router.post('/broadcast', auth('ADMIN'), notificationController.broadcast);

module.exports = router;
