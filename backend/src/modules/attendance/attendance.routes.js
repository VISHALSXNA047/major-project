const express = require('express');
const auth = require('../../common/middleware/auth.middleware');
const validate = require('../../common/middleware/validate');
const attendanceValidation = require('./attendance.validation');
const attendanceController = require('./attendance.controller');

const router = express.Router();

// Only Faculty and HOD can mark attendance
router.post('/mark', auth('FACULTY', 'HOD'), validate(attendanceValidation.markAttendance), attendanceController.markAttendance);

// Students can see their own report; Faculty/HOD/Admin can see any
router.get('/report', auth('STUDENT', 'FACULTY', 'HOD', 'ADMIN'), validate(attendanceValidation.getReport), attendanceController.getReport);
router.get('/report/:studentId', auth('FACULTY', 'HOD', 'ADMIN'), validate(attendanceValidation.getReport), attendanceController.getReport);

module.exports = router;
