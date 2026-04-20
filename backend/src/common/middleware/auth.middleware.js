const jwt = require('jsonwebtoken');
const httpStatus = require('http-status');
const config = require('../../config');
const { redisClient } = require('../../database/redis');
const { User } = require('../../modules/user/user.model');

const auth = (...requiredRoles) => async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(httpStatus.UNAUTHORIZED).send({ message: 'Please authenticate' });
    }

    const token = authHeader.split(' ')[1];

    // Check Redis Blacklist
    const isBlacklisted = await redisClient.get(`bl_${token}`);
    if (isBlacklisted) {
      return res.status(httpStatus.UNAUTHORIZED).send({ message: 'Token revoked. Please login again.' });
    }

    const payload = jwt.verify(token, config.jwt.accessSecret);
    const user = await User.findById(payload.sub);

    if (!user || user.status === 'SUSPENDED') {
      return res.status(httpStatus.UNAUTHORIZED).send({ message: 'User not found or suspended' });
    }

    if (requiredRoles.length && !requiredRoles.includes(user.role)) {
      return res.status(httpStatus.FORBIDDEN).send({ message: 'Insufficient permissions' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(httpStatus.UNAUTHORIZED).send({ message: 'Invalid token' });
  }
};

module.exports = auth;
