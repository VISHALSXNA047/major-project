const express = require('express');
const auth = require('../../common/middleware/auth.middleware');
const validate = require('../../common/middleware/validate');
const userValidation = require('./user.validation');
const userController = require('./user.controller');

const router = express.Router();

// Self endpoints
router.get('/me', auth(), userController.getMyProfile);
router.patch('/me', auth('STUDENT'), validate(userValidation.updateStudentProfile), userController.updateMyProfile);

// HOD Approval endpoints
router.post('/approve/:studentId', auth('HOD'), validate(userValidation.approveUpdate), userController.handleHODApproval);

// Admin Management endpoints
router.get('/', auth('ADMIN'), userController.getUsers);
router.get('/stats', auth('ADMIN'), userController.getStats);
router.patch('/:userId', auth('ADMIN'), userController.updateUser);
router.delete('/:userId', auth('ADMIN'), userController.deleteUser);

module.exports = router;
