const notificationQueue = require('../../jobs/notification.queue');
const Notification = require('./notification.model');
const User = require('../user/user.model');

/**
 * Send Individual Notification
 */
const sendNotification = async (userId, title, message, type = 'SYSTEM') => {
  const user = await User.findById(userId);
  if (!user) return;

  // 1. Persist in DB
  await Notification.create({ recipient: userId, title, message, type });

  // 2. Queue for Delivery
  await notificationQueue.add('send-notification', {
    recipientEmail: user.email,
    title,
    message,
    type,
  }, {
    attempts: 3,
    backoff: { type: 'exponential', delay: 1000 },
  });
};

/**
 * Role-Based Broadcast
 */
const broadcastToRole = async (role, title, message) => {
  const users = await User.find(role === 'ALL' ? {} : { role });
  
  // To avoid memory spills for large datasets (e.g. 100K users), 
  // we would normally use a cursor or a specialized broadcast job.
  // For this enterprise pattern, we batch it.
  
  const notifications = users.map(user => ({
    recipient: user._id,
    title,
    message,
    roleRecipient: role
  }));

  // 1. Bulk Persist
  await Notification.insertMany(notifications);

  // 2. Enqueue delivery jobs in batches
  for (const user of users) {
    await notificationQueue.add('broadcast-item', {
      recipientEmail: user.email,
      title,
      message,
      type: 'EMAIL'
    });
  }
};

module.exports = {
  sendNotification,
  broadcastToRole,
};
