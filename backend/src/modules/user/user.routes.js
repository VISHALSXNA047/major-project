const express = require('express');
const auth = require('../../common/middleware/auth.middleware');
const userController = require('./user.controller');

const router = express.Router();

// Only ADMIN can list users or change status
router.get('/', auth('ADMIN'), userController.getUsers);
router.get('/:userId', auth('ADMIN'), userController.getUser);
router.patch('/:userId/status', auth('ADMIN'), userController.updateUserStatus);

module.exports = router;
