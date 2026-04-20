const express = require('express');
const auth = require('../../common/middleware/auth.middleware');
const validate = require('../../common/middleware/validate');
const userValidation = require('./user.validation');
const userController = require('./user.controller');

const router = express.Router();

router.get('/me', auth(), userController.getMyProfile);
router.patch('/me', auth('STUDENT'), validate(userValidation.updateStudentProfile), userController.updateMyProfile);

// HOD Approval endpoints
router.post('/approve/:studentId', auth('HOD'), validate(userValidation.approveUpdate), userController.handleHODApproval);

// Admin User Management
router.get('/', auth('ADMIN'), userController.getAllUsers);
router.get('/:userId', auth('ADMIN'), userController.getUser);
router.patch('/:userId', auth('ADMIN'), userController.updateUser);
router.delete('/:userId', auth('ADMIN'), userController.deleteUser);

module.exports = router;
