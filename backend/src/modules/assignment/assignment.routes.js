const express = require('express');
const auth = require('../../common/middleware/auth.middleware');
const validate = require('../../common/middleware/validate');
const assignmentValidation = require('./assignment.validation');
const assignmentController = require('./assignment.controller');

const router = express.Router();

// Faculty & HOD can create assignments
router.post('/', auth('FACULTY', 'HOD'), validate(assignmentValidation.createAssignment), assignmentController.createAssignment);

// Students can submit assignments
router.post('/submit/:assignmentId', auth('STUDENT'), validate(assignmentValidation.submitAssignment), assignmentController.submitAssignment);

// List assignments for the current scope
router.get('/', auth(), assignmentController.listAssignments);

module.exports = router;
