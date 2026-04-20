const httpStatus = require('http-status');
const jwt = require('jsonwebtoken');
const moment = require('moment');
const bcrypt = require('bcryptjs');
const authRepository = require('./auth.repository');
const config = require('../../config');
const { ApiError } = require('../../common/utils/apiProxy');
const emailService = require('../../common/services/email.service');

/**
 * Auth Service
 * High-level business logic for identity and access
 */
class AuthService {
  /**
   * Register logic
   */
  async register(userData) {
    if (await authRepository.findUserByEmail(userData.email)) {
      throw new ApiError(httpStatus.BAD_REQUEST, 'Email already taken');
    }
    // Hash password before saving
    const hashedPassword = await bcrypt.hash(userData.password, config.bcrypt.saltRounds);
    return authRepository.createUser({ ...userData, password: hashedPassword });
  }

  /**
   * Login logic
   */
  async login(email, password) {
    const user = await authRepository.findUserByEmail(email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new ApiError(httpStatus.UNAUTHORIZED, 'Incorrect email or password');
    }
    if (user.status === 'SUSPENDED') {
      throw new ApiError(httpStatus.FORBIDDEN, 'Your account is suspended');
    }
    return user;
  }

  /**
   * Token Generation Logic
   */
  async generateAuthTokens(user) {
    const accessTokenExpires = moment().add(moment.duration(config.jwt.accessExpiry));
    const accessToken = this.generateToken(user.id, accessTokenExpires, config.jwt.accessSecret);

    const refreshTokenExpires = moment().add(moment.duration(config.jwt.refreshExpiry));
    const refreshToken = this.generateToken(user.id, refreshTokenExpires, config.jwt.refreshSecret);

    await authRepository.saveToken({
      token: refreshToken,
      user: user.id,
      type: 'REFRESH',
      expires: refreshTokenExpires.toDate(),
    });

    return {
      access: { token: accessToken, expires: accessTokenExpires.toDate() },
      refresh: { token: refreshToken, expires: refreshTokenExpires.toDate() },
    };
  }

  generateToken(userId, expires, secret, type) {
    const payload = {
      sub: userId,
      iat: moment().unix(),
      exp: expires.unix(),
      type,
    };
    return jwt.sign(payload, secret);
  }

  /**
   * Refresh Token Rotation
   */
  async refreshAuth(refreshToken) {
    try {
      const payload = jwt.verify(refreshToken, config.jwt.refreshSecret);
      const refreshTokenDoc = await authRepository.getToken(refreshToken, 'REFRESH');
      if (!refreshTokenDoc) {
        throw new Error();
      }
      const user = await authRepository.findUserById(payload.sub);
      if (!user) {
        throw new Error();
      }
      await authRepository.deleteToken(refreshTokenDoc.id);
      return this.generateAuthTokens(user);
    } catch (error) {
      throw new ApiError(httpStatus.UNAUTHORIZED, 'Please authenticate');
    }
  }

  /**
   * Logout logic
   */
  async logout(refreshToken) {
    const refreshTokenDoc = await authRepository.getToken(refreshToken, 'REFRESH');
    if (!refreshTokenDoc) {
      throw new ApiError(httpStatus.NOT_FOUND, 'Not found');
    }
    await authRepository.deleteToken(refreshTokenDoc.id);
  }

  /**
   * Forgot password logic
   */
  async forgotPassword(email) {
    const user = await authRepository.findUserByEmail(email);
    if (!user) {
      throw new ApiError(httpStatus.NOT_FOUND, 'No users found with this email');
    }
    const expires = moment().add(config.jwt.resetPasswordExpirationMinutes, 'minutes');
    const resetPasswordToken = this.generateToken(user.id, expires, config.jwt.accessSecret, 'RESET_PASSWORD');
    await authRepository.saveToken({
      token: resetPasswordToken,
      user: user.id,
      type: 'RESET_PASSWORD',
      expires: expires.toDate(),
    });
    await emailService.sendResetPasswordEmail(email, resetPasswordToken);
  }

  /**
   * Reset password logic
   */
  async resetPassword(token, newPassword) {
    try {
      const payload = jwt.verify(token, config.jwt.accessSecret);
      const tokenDoc = await authRepository.getToken(token, 'RESET_PASSWORD');
      if (!tokenDoc || tokenDoc.user.toString() !== payload.sub) {
        throw new Error();
      }
      const hashedPassword = await bcrypt.hash(newPassword, config.bcrypt.saltRounds);
      await authRepository.updateUserById(payload.sub, { password: hashedPassword });
      await authRepository.deleteToken(tokenDoc.id);
    } catch (error) {
      throw new ApiError(httpStatus.UNAUTHORIZED, 'Password reset failed');
    }
  }

  /**
   * Send verification email logic
   */
  async sendVerificationEmail(user) {
    const expires = moment().add(config.jwt.verifyEmailExpirationMinutes, 'minutes');
    const verifyEmailToken = this.generateToken(user.id, expires, config.jwt.accessSecret, 'VERIFY_EMAIL');
    await authRepository.saveToken({
      token: verifyEmailToken,
      user: user.id,
      type: 'VERIFY_EMAIL',
      expires: expires.toDate(),
    });
    await emailService.sendVerificationEmail(user.email, verifyEmailToken);
  }

  /**
   * Verify email logic
   */
  async verifyEmail(token) {
    try {
      const payload = jwt.verify(token, config.jwt.accessSecret);
      const tokenDoc = await authRepository.getToken(token, 'VERIFY_EMAIL');
      if (!tokenDoc || tokenDoc.user.toString() !== payload.sub) {
        throw new Error();
      }
      await authRepository.deleteToken(tokenDoc.id);
      await authRepository.updateUserById(payload.sub, { isEmailVerified: true });
    } catch (error) {
      throw new ApiError(httpStatus.UNAUTHORIZED, 'Email verification failed');
    }
  }
}

module.exports = new AuthService();
