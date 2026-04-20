const express = require('express');
const auth = require('../../common/middleware/auth.middleware');
const notificationController = require('./notification.controller');

const router = express.Router();

// Get personalized notification feed
router.get('/me', auth(), notificationController.getMyFeed);

// Mark as read
router.patch('/:id/read', auth(), notificationController.markAsRead);

// Admin-only broadcast
router.post('/broadcast', auth('ADMIN', 'HOD'), notificationController.create);

module.exports = router;
