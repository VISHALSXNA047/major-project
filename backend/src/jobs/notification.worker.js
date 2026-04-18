const { Worker } = require('bullmq');
const config = require('../config');
const logger = require('../common/logger');

const notificationWorker = new Worker(
  'notificationQueue',
  async (job) => {
    const { title, message, targetRole } = job.data;
    logger.info(`Sending Notification [${targetRole}]: ${title} - ${message}`);
    // Here we would implement real push/email logic
  },
  {
    connection: {
      host: config.redis.host,
      port: config.redis.port,
    },
  }
);

notificationWorker.on('completed', (job) => {
  logger.info(`Job ${job.id} completed successfully`);
});

notificationWorker.on('failed', (job, err) => {
  logger.error(`Job ${job.id} failed with error: ${err.message}`);
});

module.exports = notificationWorker;
