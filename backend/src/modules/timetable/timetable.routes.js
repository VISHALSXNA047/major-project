const express = require('express');
const auth = require('../../common/middleware/auth.middleware');
const timetableController = require('./timetable.controller');

const router = express.Router();

// Only ADMIN or HOD can modify the timetable
router.post('/', auth('ADMIN', 'HOD'), timetableController.addEntry);

module.exports = router;
