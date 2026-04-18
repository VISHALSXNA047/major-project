const { Worker } = require('bullmq');
const config = require('../../config');
const logger = require('../../common/logger');
// Mock email/push provider
const sendMail = async (email, message) => logger.info(`Sending Email to ${email}: ${message}`);

const notificationWorker = new Worker(
  'notificationQueue',
  async (job) => {
    const { type, recipientEmail, title, message } = job.data;
    
    logger.info(`Processing Job ${job.id} for ${recipientEmail}`);

    try {
      if (type === 'EMAIL') {
        await sendMail(recipientEmail, message);
      }
      // Add more delivery methods here (SMS, Push, etc.)
    } catch (error) {
      logger.error(`Error processing job ${job.id}: ${error.message}`);
      throw error; // Let BullMQ handle retries
    }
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
  logger.error(`Job ${job.id} failed: ${err.message}`);
});

module.exports = notificationWorker;
