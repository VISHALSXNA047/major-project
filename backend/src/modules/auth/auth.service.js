const httpStatus = require('http-status');
const jwt = require('jsonwebtoken');
const moment = require('moment');
const config = require('../../config');
const authRepository = require('./auth.repository');
const { redisClient } = require('../../database/redis');

/**
 * Generate JWT Token
 */
const generateToken = (userId, expires, secret) => {
  const payload = {
    sub: userId,
    iat: Math.floor(Date.now() / 1000),
    exp: expires.unix(),
  };
  return jwt.sign(payload, secret);
};

/**
 * Generate Auth Tokens (Access + Refresh)
 */
const generateAuthTokens = async (user) => {
  const accessTokenExpires = moment().add(15, 'minutes');
  const accessToken = generateToken(user.id, accessTokenExpires, config.jwt.accessSecret);

  const refreshTokenExpires = moment().add(7, 'days');
  const refreshToken = generateToken(user.id, refreshTokenExpires, config.jwt.refreshSecret);

  await authRepository.saveRefreshToken({
    token: refreshToken,
    user: user.id,
    expires: refreshTokenExpires.toDate(),
  });

  return {
    access: { token: accessToken, expires: accessTokenExpires.toDate() },
    refresh: { token: refreshToken, expires: refreshTokenExpires.toDate() },
  };
};

/**
 * Login logic
 */
const loginUserWithEmailAndPassword = async (email, password) => {
  const user = await authRepository.findUserByEmail(email);
  if (!user || !(await user.isPasswordMatch(password))) {
    throw new Error('Incorrect email or password');
  }
  if (user.status === 'SUSPENDED') {
    throw new Error('User account is suspended');
  }
  return user;
};

/**
 * Token Rotation Logic
 */
const refreshAuth = async (refreshToken) => {
  const refreshTokenDoc = await authRepository.findRefreshToken(refreshToken);
  if (!refreshTokenDoc) {
    throw new Error('Invalid refresh token');
  }

  const user = await authRepository.findUserById(refreshTokenDoc.user);
  if (!user) throw new Error('User not found');

  // Rotate: Revoke old and generate new
  await authRepository.revokeRefreshToken(refreshTokenDoc.id);
  return generateAuthTokens(user);
};

/**
 * Logout Logic (Blacklisting via Redis)
 */
const logout = async (refreshToken, accessToken) => {
  const refreshTokenDoc = await authRepository.findRefreshToken(refreshToken);
  if (refreshTokenDoc) {
    await authRepository.revokeRefreshToken(refreshTokenDoc.id);
  }
  
  // Blacklist Access Token in Redis for its remaining TTL
  const decoded = jwt.decode(accessToken);
  const ttl = decoded.exp - Math.floor(Date.now() / 1000);
  if (ttl > 0) {
    await redisClient.set(`bl_${accessToken}`, 'logout', { EX: ttl });
  }
};

module.exports = {
  generateAuthTokens,
  loginUserWithEmailAndPassword,
  refreshAuth,
  logout,
};
