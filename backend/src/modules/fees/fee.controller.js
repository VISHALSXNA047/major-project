const httpStatus = require('http-status');
const feeService = require('./fee.service');
const { catchAsync, sendResponse } = require('../../common/utils/apiProxy');

/**
 * Fees Controller
 * Standardized endpoints for payment ingestion and financial reporting
 */
class FeesController {
  payFees = catchAsync(async (req, res) => {
    // Only students can pay for themselves, unless admin/accountant logic is added
    const studentId = req.user.role === 'STUDENT' ? req.user.id : req.body.studentId;
    
    const result = await feeService.processPayment(studentId, req.user.tenantId, req.body);
    
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Payment processed and account updated',
      data: result,
    });
  });

  getFinancialSummary = catchAsync(async (req, res) => {
    const studentId = req.user.role === 'STUDENT' ? req.user.id : req.params.studentId;
    const data = await feeService.getSummary(studentId, req.user.tenantId);
    
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Financial summary retrieved',
      data,
    });
  });
}

module.exports = new FeesController();
