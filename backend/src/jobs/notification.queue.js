const { Queue } = require('bullmq');
const config = require('../../config');

const notificationQueue = new Queue('notificationQueue', {
  connection: {
    host: config.redis.host,
    port: config.redis.port,
  },
});

module.exports = notificationQueue;
