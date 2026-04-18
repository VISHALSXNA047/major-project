const express = require('express');
const auth = require('../../common/middleware/auth.middleware');
const marksController = require('./marks.controller');

const router = express.Router();

// Faculty can save original marks
router.post('/', auth('FACULTY'), marksController.saveMarks);

// Only ADMIN can override marks
router.patch('/override/:marksId', auth('ADMIN'), marksController.overrideMarks);

module.exports = router;
