const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const httpStatus = require('http-status');
const morgan = require('morgan');
const config = require('./config');
const { errorConverter, errorHandler } = require('./common/middleware/error.middleware');
const { ApiError } = require('./common/utils');

const swaggerUi = require('swagger-ui-express');
const specs = require('./config/swagger');

// Import Routes
const authRoutes = require('./modules/auth/auth.routes');
const userRoutes = require('./modules/user/user.routes');
const attendanceRoutes = require('./modules/attendance/attendance.routes');
const marksRoutes = require('./modules/marks/marks.routes');
const timetableRoutes = require('./modules/timetable/timetable.routes');
const feeRoutes = require('./modules/fees/fee.routes');
const assignmentRoutes = require('./modules/assignment/assignment.routes');

const app = express();

// Set HTTP security headers
app.use(helmet());

// Logging
if (config.env !== 'test') {
  app.use(morgan('dev'));
}

// Swagger API Docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

// Parse json request body
app.use(express.json());

// Parse urlencoded request body
app.use(express.urlencoded({ extended: true }));

// Enable cors
app.use(cors());
app.options('*', cors());

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/attendance', attendanceRoutes);
app.use('/api/v1/marks', marksRoutes);
app.use('/api/v1/timetable', timetableRoutes);
app.use('/api/v1/fees', feeRoutes);
app.use('/api/v1/assignment', assignmentRoutes);

// Send back a 404 error for any unknown api request
app.use((req, res, next) => {
  next(new ApiError(httpStatus.NOT_FOUND, 'Not found'));
});

// Convert error to ApiError, if needed
app.use(errorConverter);

// Handle error
app.use(errorHandler);

module.exports = app;
