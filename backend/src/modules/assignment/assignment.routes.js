const express = require('express');
const auth = require('../../common/middleware/auth.middleware');
const assignmentController = require('./assignment.controller');

const router = express.Router();

router.post('/', auth('FACULTY'), assignmentController.createAssignment);
router.post('/submit/:assignmentId', auth('STUDENT'), assignmentController.submitAssignment);

module.exports = router;
