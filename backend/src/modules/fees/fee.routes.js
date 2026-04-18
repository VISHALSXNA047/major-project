const express = require('express');
const auth = require('../../common/middleware/auth.middleware');
const feeController = require('./fee.controller');

const router = express.Router();

router.get('/balance/:studentId?', auth('STUDENT', 'ADMIN', 'HOD'), feeController.getBalance);
router.post('/pay', auth('ADMIN'), feeController.payFees); // Usually accounts/admin records payment

module.exports = router;
