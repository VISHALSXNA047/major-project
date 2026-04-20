const express = require('express');
const auth = require('../../common/middleware/auth.middleware');
const assignmentController = require('./assignment.controller');

const router = express.Router();

// Faculty/HOD/Admin can publish tasks
router.post('/', auth('FACULTY', 'HOD', 'ADMIN'), assignmentController.createAssignment);

// Faculty can view all submissions for a task
router.get('/:assignmentId/submissions', auth('FACULTY', 'HOD', 'ADMIN'), assignmentController.getSubmissions);

// Students can see their task dashboard
router.get('/my-dashboard', auth('STUDENT'), assignmentController.getStudentDashboard);

// Students submit work
router.post('/:assignmentId/submit', auth('STUDENT'), assignmentController.submitAssignment);

module.exports = router;
