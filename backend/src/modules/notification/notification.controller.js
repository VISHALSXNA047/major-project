const httpStatus = require('http-status');
const notificationService = require('./notification.service');
const { catchAsync, sendResponse } = require('../../common/utils/apiProxy');

/**
 * Notification Controller
 */
class NotificationController {
  create = catchAsync(async (req, res) => {
    const notification = await notificationService.createNotification(req.user.tenantId, req.user.id, req.body);
    
    sendResponse(res, {
      statusCode: httpStatus.CREATED,
      success: true,
      data: notification,
    });
  });

  getMyFeed = catchAsync(async (req, res) => {
    const notifications = await notificationService.getUserFeed(req.user, req.user.tenantId);
    
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      data: notifications,
    });
  });

  markAsRead = catchAsync(async (req, res) => {
    const { id } = req.params;
    await notificationService.markRead(id, req.user.id);
    
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Notification acknowledged',
    });
  });
}

module.exports = new NotificationController();
