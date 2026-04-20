const httpStatus = require('http-status');
const userService = require('./user.service');
const { catchAsync, sendResponse } = require('../../common/utils/apiProxy');

/**
 * User Controller
 * Managing identity feeds and profile lifecycle actions
 */
class UserController {
  getMyProfile = catchAsync(async (req, res) => {
    const data = await userService.getProfile(req.user.id, req.user.role);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Profile retrieved',
      data,
    });
  });

  updateMyProfile = catchAsync(async (req, res) => {
    if (req.user.role !== 'STUDENT') {
      return sendResponse(res, {
        statusCode: httpStatus.FORBIDDEN,
        success: false,
        message: 'Direct updates currently restricted for your role',
      });
    }

    const result = await userService.requestStudentProfileUpdate(req.user.id, req.body);
    
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: result.message || 'Profile update processed',
      data: result.data,
    });
  });

  handleHODApproval = catchAsync(async (req, res) => {
    const { studentId } = req.params;
    const { approved } = req.body;
    
    const updatedProfile = await userService.handleProfileApproval(studentId, approved);
    
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: approved ? 'Profile update approved and applied' : 'Profile update rejected',
      data: updatedProfile,
    });
  });

  // --- ADMIN ACTIONS ---

  getUsers = catchAsync(async (req, res) => {
    const { role, status, search, page, limit } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { email: { $regex: search, $options: 'i' } }
        // Note: Can add more search fields if needed
      ];
    }
    
    const options = {
      page: parseInt(page, 10) || 1,
      limit: parseInt(limit, 10) || 10,
    };

    const result = await userService.queryUsers(filter, options);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      data: result,
    });
  });

  updateUser = catchAsync(async (req, res) => {
    const user = await userService.updateUser(req.params.userId, req.body);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'User updated successfully',
      data: user,
    });
  });

  deleteUser = catchAsync(async (req, res) => {
    await userService.deleteUser(req.params.userId);
    sendResponse(res, {
      statusCode: httpStatus.NO_CONTENT,
      success: true,
      message: 'User deleted successfully',
    });
  });

  getStats = catchAsync(async (req, res) => {
    const stats = await userService.getAdminStats();
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      data: stats,
    });
  });
}

module.exports = new UserController();
