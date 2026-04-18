const app = require('./app');
const config = require('./config');
const connectDB = require('./database');
const { connectRedis } = require('./database/redis');
const logger = require('./common/logger');

let server;

const startServer = async () => {
  try {
    // 1. Connect MongoDB
    await connectDB();
    
    // 2. Connect Redis
    await connectRedis();

    // 3. Start Server
    server = app.listen(config.port, () => {
      logger.info(`Server started on port ${config.port} in ${config.env} mode`);
    });
  } catch (error) {
    logger.error(`Critical error during startup: ${error.message}`);
    process.exit(1);
  }
};

// Graceful Shutdown
const exitHandler = () => {
  if (server) {
    server.close(() => {
      logger.info('Server closed');
      process.exit(1);
    });
  } else {
    process.exit(1);
  }
};

process.on('uncaughtException', (error) => {
  logger.error(`Uncaught Exception: ${error.message}`);
  exitHandler();
});

process.on('unhandledRejection', (error) => {
  logger.error(`Unhandled Rejection: ${error.message}`);
  exitHandler();
});

startServer();
