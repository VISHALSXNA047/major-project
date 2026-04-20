const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const httpStatus = require('http-status');
const config = require('./config');
const { errorConverter, errorHandler } = require('./common/middleware/error');
const swaggerUi = require('swagger-ui-express');
const specs = require('./config/swagger');

const authRoutes = require('./modules/auth/auth.routes');
const userRoutes = require('./modules/user/user.routes');
const attendanceRoutes = require('./modules/attendance/attendance.routes');
const marksRoutes = require('./modules/marks/marks.routes');
const timetableRoutes = require('./modules/timetable/timetable.routes');
const feeRoutes = require('./modules/fees/fee.routes');
const notificationRoutes = require('./modules/notification/notification.routes');
const assignmentRoutes = require('./modules/assignment/assignment.routes');
const adminRoutes = require('./modules/admin/admin.routes');

const app = express();

// Security Middleware
app.use(helmet());

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});
if (config.env === 'production') {
  app.use('/api', limiter);
}

// Compression
app.use(compression());

// Swagger Docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

// Logging Middleware
if (config.env !== 'test') {
  app.use(morgan('dev'));
}

// Body Parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS
app.use(cors());

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/attendance', attendanceRoutes);
app.use('/api/v1/marks', marksRoutes);
app.use('/api/v1/timetable', timetableRoutes);
app.use('/api/v1/fees', feeRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/assignments', assignmentRoutes);
app.use('/api/v1/admin', adminRoutes);

// Error Handling
app.use(errorConverter);
app.use(errorHandler);

module.exports = app;
