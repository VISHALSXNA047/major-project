const express = require('express');
const auth = require('../../common/middleware/auth.middleware');
const attendanceController = require('./attendance.controller');

const router = express.Router();

// Only Faculty and HOD can mark attendance
router.post('/mark', auth('FACULTY', 'HOD'), attendanceController.markAttendance);

// Students can see their own report
router.get('/my-report', auth('STUDENT'), attendanceController.getMyAttendanceReport);

// Faculty/HOD/Admin can see any student's report
router.get('/report/:studentId', auth('FACULTY', 'HOD', 'ADMIN'), attendanceController.getStudentAttendanceReport);

module.exports = router;
