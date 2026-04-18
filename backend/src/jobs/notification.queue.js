const { Queue } = require('bullmq');
const config = require('../config');

const notificationQueue = new Queue('notifications', {
  connection: {
    host: config.redis.host,
    port: config.redis.port,
    password: config.redis.password,
  },
});

const addNotificationToQueue = async (data) => {
  await notificationQueue.add('send-notification', data, {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 1000,
    },
  });
};

module.exports = {
  notificationQueue,
  addNotificationToQueue,
};
