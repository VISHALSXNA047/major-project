const httpStatus = require('http-status');
const jwt = require('jsonwebtoken');
const moment = require('moment');
const bcrypt = require('bcryptjs');
const authRepository = require('./auth.repository');
const config = require('../../config');
const { ApiError } = require('../../common/utils/apiProxy');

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
    const accessTokenExpires = moment().add(config.jwt.accessExpirationMinutes, 'minutes');
    const accessToken = this.generateToken(user.id, accessTokenExpires, config.jwt.accessSecret);

    const refreshTokenExpires = moment().add(config.jwt.refreshExpirationDays, 'days');
    const refreshToken = this.generateToken(user.id, refreshTokenExpires, config.jwt.refreshSecret);

    await authRepository.saveRefreshToken({
      token: refreshToken,
      user: user.id,
      expires: refreshTokenExpires.toDate(),
      tenantId: user.tenantId, // Multi-tenant aware
    });

    return {
      access: { token: accessToken, expires: accessTokenExpires.toDate() },
      refresh: { token: refreshToken, expires: refreshTokenExpires.toDate() },
    };
  }

  generateToken(userId, expires, secret) {
    const payload = {
      sub: userId,
      iat: moment().unix(),
      exp: expires.unix(),
    };
    return jwt.sign(payload, secret);
  }

  /**
   * Refresh Token Rotation
   */
  async refreshAuth(refreshToken) {
    const refreshTokenDoc = await authRepository.getRefreshToken(refreshToken);
    if (!refreshTokenDoc) {
      throw new ApiError(httpStatus.UNAUTHORIZED, 'Invalid or expired refresh token');
    }
    
    // Revoke old token
    await authRepository.updateRefreshToken(refreshTokenDoc.id, { isBlacklisted: true });

    const user = await authRepository.findUserById(refreshTokenDoc.user);
    if (!user) {
      throw new ApiError(httpStatus.UNAUTHORIZED, 'User no longer exists');
    }

    return this.generateAuthTokens(user);
  }

  /**
   * Logout logic
   */
  async logout(refreshToken) {
    const refreshTokenDoc = await authRepository.getRefreshToken(refreshToken);
    if (!refreshTokenDoc) {
      throw new ApiError(httpStatus.NOT_FOUND, 'Refresh token not found');
    }
    await authRepository.updateRefreshToken(refreshTokenDoc.id, { isBlacklisted: true });
  }
}

module.exports = new AuthService();
