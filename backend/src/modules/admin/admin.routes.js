const express = require('express');
const auth = require('../../common/middleware/auth.middleware');
const adminController = require('./admin.controller');

const router = express.Router();

// Dashboard stats
router.get('/stats', auth(), adminController.getStats);

module.exports = router;
