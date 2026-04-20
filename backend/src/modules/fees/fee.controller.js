const httpStatus = require('http-status');
const feeService = require('./fee.service');
const { catchAsync, sendResponse } = require('../../common/utils/apiProxy');

/**
 * Fee Controller
 * Professional ledger management for student institutions
 */
class FeeController {
  getMySummary = catchAsync(async (req, res) => {
    const data = await feeService.getSummary(req.user.id, req.user.tenantId);
    
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      data,
    });
  });

  getStudentSummaryAdmin = catchAsync(async (req, res) => {
    const { studentId } = req.params;
    const data = await feeService.getSummary(studentId, req.user.tenantId);
    
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      data,
    });
  });

  addTransaction = catchAsync(async (req, res) => {
    const { studentId, amount, method } = req.body;
    const result = await feeService.processPayment(studentId, req.user.tenantId, { amount, method });
    
    sendResponse(res, {
      statusCode: httpStatus.CREATED,
      success: true,
      message: 'Transaction recorded and ledger updated',
      data: result,
    });
  });

  getAllAccounts = catchAsync(async (req, res) => {
    const { status } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const data = await feeService.getAllAccounts(req.user.tenantId, filter);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      data,
    });
  });
}

module.exports = new FeeController();
