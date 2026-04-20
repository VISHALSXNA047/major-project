const express = require('express');
const auth = require('../../common/middleware/auth.middleware');
const validate = require('../../common/middleware/validate');
const feeValidation = require('./fee.validation');
const feeController = require('./fee.controller');

const router = express.Router();

// Students view their own summary
router.get('/my-summary', auth('STUDENT'), feeController.getMySummary);

// Admins/HODs view any student's summary
router.get('/summary/:studentId', auth('ADMIN', 'HOD'), feeController.getStudentSummaryAdmin);

// Admin Treasury view
router.get('/accounts', auth('ADMIN'), feeController.getAllAccounts);

// Only ADMIN can record institutional transactions
router.post('/transaction', auth('ADMIN'), validate(feeValidation.addTransaction), feeController.addTransaction);

module.exports = router;
