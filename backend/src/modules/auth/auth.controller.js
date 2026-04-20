const httpStatus = require('http-status');
const authService = require('./auth.service');
const { catchAsync, sendResponse } = require('../../common/utils/apiProxy');

/**
 * Auth Controller
 * Standardized request/response handling for identity endpoints
 */
class AuthController {
  register = catchAsync(async (req, res) => {
    const user = await authService.register(req.body);
    sendResponse(res, {
      statusCode: httpStatus.CREATED,
      success: true,
      message: 'User registered successfully',
      data: { user },
    });
  });

  login = catchAsync(async (req, res) => {
    const { email, password } = req.body;
    const user = await authService.login(email, password);
    const tokens = await authService.generateAuthTokens(user);
    
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Login successful',
      data: { user, tokens },
    });
  });

  refreshTokens = catchAsync(async (req, res) => {
    const tokens = await authService.refreshAuth(req.body.refreshToken);
    
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Tokens refreshed successfully',
      data: { tokens },
    });
  });

  logout = catchAsync(async (req, res) => {
    await authService.logout(req.body.refreshToken);
    
    sendResponse(res, {
      statusCode: httpStatus.NO_CONTENT,
      success: true,
      message: 'Logged out successfully',
    });
  });

  forgotPassword = catchAsync(async (req, res) => {
    await authService.forgotPassword(req.body.email);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Password reset email sent',
    });
  });

  resetPassword = catchAsync(async (req, res) => {
    await authService.resetPassword(req.query.token, req.body.password);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Password reset successful',
    });
  });

  sendVerificationEmail = catchAsync(async (req, res) => {
    await authService.sendVerificationEmail(req.user);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Verification email sent',
    });
  });

  verifyEmail = catchAsync(async (req, res) => {
    await authService.verifyEmail(req.query.token);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Email verified successfully',
    });
  });
}

module.exports = new AuthController();
