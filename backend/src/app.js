const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const httpStatus = require('http-status');
const config = require('./config');
const logger = require('./common/logger');

const authRoutes = require('./modules/auth/auth.routes');
const userRoutes = require('./modules/user/user.routes');
const attendanceRoutes = require('./modules/attendance/attendance.routes');
const marksRoutes = require('./modules/marks/marks.routes');
const timetableRoutes = require('./modules/timetable/timetable.routes');
const feeRoutes = require('./modules/fees/fee.routes');
const notificationRoutes = require('./modules/notification/notification.routes');
const assignmentRoutes = require('./modules/assignment/assignment.routes');

const app = express();

// Security Middleware
app.use(helmet());

// Logging Middleware
if (config.env !== 'test') {
  app.use(morgan('dev'));
}

// Body Parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS
app.use(cors());
app.options('*', cors());

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/attendance', attendanceRoutes);
app.use('/api/v1/marks', marksRoutes);
app.use('/api/v1/timetable', timetableRoutes);
app.use('/api/v1/fees', feeRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/assignments', assignmentRoutes);

// Base Route
app.get('/', (req, res) => {
  res.status(httpStatus.OK).send('College ERP SaaS API Foundation Ready');
});

// 404 handler
app.use((req, res, next) => {
  res.status(httpStatus.NOT_FOUND).send({
    success: false,
    message: 'Resource not found',
  });
});

module.exports = app;
