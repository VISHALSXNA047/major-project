const httpStatus = require('http-status');
const analyticsService = require('./analytics.service');
const { catchAsync, sendResponse } = require('../../common/utils/apiProxy');

class AdminController {
  getStats = catchAsync(async (req, res) => {
    const stats = await analyticsService.getDashboardStats(req.user);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Dashboard stats retrieved',
      data: stats,
    });
  });
}

module.exports = new AdminController();
