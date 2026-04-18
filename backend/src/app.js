const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const httpStatus = require('http-status');
const morgan = require('morgan');
const config = require('./config');
const { errorConverter, errorHandler } = require('./common/middleware/error.middleware');
const { ApiError } = require('./common/utils');

// Import Routes
const authRoutes = require('./modules/auth/auth.routes');
// const userRoutes = require('./modules/user/user.routes');

const app = express();

// Set HTTP security headers
app.use(helmet());

// Logging
if (config.env !== 'test') {
  app.use(morgan('dev'));
}

// Parse json request body
app.use(express.json());

// Parse urlencoded request body
app.use(express.urlencoded({ extended: true }));

// Enable cors
app.use(cors());
app.options('*', cors());

// API Routes
app.use('/api/v1/auth', authRoutes);
// app.use('/api/v1/users', userRoutes);

// Send back a 404 error for any unknown api request
app.use((req, res, next) => {
  next(new ApiError(httpStatus.NOT_FOUND, 'Not found'));
});

// Convert error to ApiError, if needed
app.use(errorConverter);

// Handle error
app.use(errorHandler);

module.exports = app;
