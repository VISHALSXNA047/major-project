const httpStatus = require('http-status');
const { ApiError } = require('../utils');

const validate = (schema) => (req, res, next) => {
  const { value, error } = schema.safeParse({
    params: req.params,
    query: req.query,
    body: req.body,
  });

  if (error) {
    const errorMessage = error.issues.map((details) => details.message).join(', ');
    return next(new ApiError(httpStatus.BAD_REQUEST, errorMessage));
  }
  Object.assign(req, value);
  return next();
};

module.exports = validate;
