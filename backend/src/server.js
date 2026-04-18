const app = require('./app');
const config = require('./config');
const connectDB = require('./database');
const { connectRedis } = require('./database/redis');
const logger = require('./common/logger');

let server;

const startServer = async () => {
  // Connect to DBs
  await connectDB();
  await connectRedis();

  server = app.listen(config.port, () => {
    logger.info(`Listening to port ${config.port}`);
  });
};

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

const unexpectedErrorHandler = (error) => {
  logger.error(error);
  exitHandler();
};

process.on('uncaughtException', unexpectedErrorHandler);
process.on('unhandledRejection', unexpectedErrorHandler);

process.on('SIGTERM', () => {
  logger.info('SIGTERM received');
  if (server) {
    server.close();
  }
});

startServer();
