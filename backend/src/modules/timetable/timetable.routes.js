const express = require('express');
const auth = require('../../common/middleware/auth.middleware');
const validate = require('../../common/middleware/validate');
const timetableValidation = require('./timetable.validation');
const timetableController = require('./timetable.controller');

const router = express.Router();

// Only ADMIN and HOD can create schedules
router.post('/', auth('ADMIN', 'HOD'), validate(timetableValidation.createSchedule), timetableController.createSchedule);

// Faculty can see their own schedule
router.get('/faculty', auth('FACULTY'), timetableController.getFacultyTimetable);

// Accessible by all authenticated users to view a batch schedule
router.get('/:batch', auth(), timetableController.getBatchTimetable);

module.exports = router;
