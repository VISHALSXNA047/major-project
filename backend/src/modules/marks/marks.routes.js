const express = require('express');
const auth = require('../../common/middleware/auth.middleware');
const validate = require('../../common/middleware/validate');
const marksValidation = require('./marks.validation');
const marksController = require('./marks.controller');

const router = express.Router();

// Faculty and HOD can add marks
router.post('/', auth('FACULTY', 'HOD'), validate(marksValidation.addMarks), marksController.addMarks);

// Only ADMIN can override locked marks
router.patch('/override/:marksId', auth('ADMIN'), validate(marksValidation.overrideMarks), marksController.overrideMarks);

module.exports = router;
