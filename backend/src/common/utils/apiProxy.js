/**
 * Standard API Error class
 */
class ApiError extends Error {
  constructor(statusCode, message, isOperational = true, stack = '') {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

/**
 * Standardize API Response format
 */
const sendResponse = (res, { statusCode, success, message, data = null, error = null }) => {
  return res.status(statusCode).json({
    success,
    message,
    data,
    error,
  });
};

/**
 * Wrap async controller functions to catch errors
 */
const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch((err) => next(err));
};

module.exports = {
  ApiError,
  sendResponse,
  catchAsync,
};
