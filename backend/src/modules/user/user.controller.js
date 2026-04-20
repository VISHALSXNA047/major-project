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
    // Note: Business rule only allows Students to have the edit-limit constraint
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

  getAllUsers = catchAsync(async (req, res) => {
    const filter = req.query.role ? { role: req.query.role } : {};
    const result = await userService.getUsers(filter);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Users retrieved',
      data: result,
    });
  });

  getUser = catchAsync(async (req, res) => {
    const result = await userService.getUserById(req.params.userId);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'User retrieved',
      data: result,
    });
  });

  updateUser = catchAsync(async (req, res) => {
    const result = await userService.updateUser(req.params.userId, req.body);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'User updated successfully',
      data: result,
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
}

module.exports = new UserController();
