const httpStatus = require('http-status');
const notificationService = require('./notification.service');
const { catchAsync, sendResponse } = require('../../common/utils/apiProxy');

/**
 * Notification Controller
 * Management of user notification feeds and institutional broadcasts
 */
class NotificationController {
  broadcast = catchAsync(async (req, res) => {
    // Note: This matches the /api/v1/notification POST requirement
    await notificationService.broadcast(req.user.tenantId, req.body);
    
    sendResponse(res, {
      statusCode: httpStatus.ACCEPTED,
      success: true,
      message: 'Broadcasting in progress',
    });
  });

  getMyNotifications = catchAsync(async (req, res) => {
    const notifications = await notificationService.getUserFeed(req.user.id, req.user.tenantId);
    
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Notification feed retrieved',
      data: notifications,
    });
  });
}

module.exports = new NotificationController();
