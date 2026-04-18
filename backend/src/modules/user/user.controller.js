const httpStatus = require('http-status');
const { catchAsync, sendResponse } = require('../../common/utils');
const userService = require('./user.service');
const paginate = require('../../common/utils/pagination');
const User = require('./user.model');

const getUsers = catchAsync(async (req, res) => {
  const { limit, cursor, role } = req.query;
  const filter = role ? { role } : {};
  
  const data = await paginate(User, {
    filter,
    limit: parseInt(limit, 10) || 10,
    cursor,
  });

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Users fetched successfully',
    data,
  });
});

const getUser = catchAsync(async (req, res) => {
  const user = await userService.getUserById(req.params.userId);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'User fetched successfully',
    data: user,
  });
});

const updateUserStatus = catchAsync(async (req, res) => {
  const user = await userService.updateUserById(req.params.userId, { status: req.body.status });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: `User status updated to ${req.body.status}`,
    data: user,
  });
});

module.exports = {
  getUsers,
  getUser,
  updateUserStatus,
};
