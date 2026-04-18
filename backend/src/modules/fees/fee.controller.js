const httpStatus = require('http-status');
const { catchAsync, sendResponse } = require('../../common/utils');
const feeService = require('./fee.service');

const getBalance = catchAsync(async (req, res) => {
  const userId = req.user.role === 'STUDENT' ? req.user.id : req.params.studentId;
  const balance = await feeService.getStudentBalance(userId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Fee balance fetched',
    data: balance,
  });
});

const payFees = catchAsync(async (req, res) => {
  const transaction = await feeService.recordTransaction({
    ...req.body,
    type: 'FEES_PAYMENT',
    performedBy: req.user.id,
  });
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'Payment recorded successfully',
    data: transaction,
  });
});

module.exports = {
  getBalance,
  payFees,
};
