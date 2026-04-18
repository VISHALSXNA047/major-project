const httpStatus = require('http-status');

const validate = (schema) => (req, res, next) => {
  try {
    const validated = schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    Object.assign(req, validated);
    next();
  } catch (error) {
    const errorMessage = error.errors.map((details) => details.message).join(', ');
    return res.status(httpStatus.BAD_REQUEST).send({ message: errorMessage });
  }
};

module.exports = validate;
