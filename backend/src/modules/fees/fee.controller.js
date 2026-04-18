const httpStatus = require('http-status');
const feeService = require('./fee.service');
const { catchAsync, sendResponse } = require('../../common/utils/apiProxy');

/**
 * Fees Controller
 * Standardized endpoints for payment ingestion and financial reporting
 */
class FeesController {
  getMySummary = catchAsync(async (req, res) => {
    const data = await feeService.getSummary(req.user.id, req.user.tenantId);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Financial summary retrieved',
      data,
    });
  });

  getStudentSummaryAdmin = catchAsync(async (req, res) => {
    const { studentId } = req.params;
    const data = await feeService.getSummary(studentId, req.user.tenantId);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Student financial summary retrieved',
      data,
    });
  });

  addTransaction = catchAsync(async (req, res) => {
    const result = await feeService.processPayment(req.body.studentId, req.user.tenantId, req.body);
    sendResponse(res, {
      statusCode: httpStatus.CREATED,
      success: true,
      message: 'Transaction recorded successfully',
      data: result,
    });
  });
}

module.exports = new FeesController();
