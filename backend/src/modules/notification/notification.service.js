const notificationRepository = require('./notification.repository');
const User = require('../user/user.model');

/**
 * Notification Service
 * Business logic for institutional alerts and role-based broadcasts
 */
class NotificationService {
  /**
   * Broadcast to a specific role
   * Optimized for multi-tenant segment reach
   */
  async broadcast(tenantId, broadcastData) {
    const { role, title, message } = broadcastData;
    
    // 1. Identify Target Recipients
    const filter = { tenantId, status: 'ACTIVE' };
    if (role !== 'ALL') filter.role = role;
    
    const users = await User.find(filter).select('_id');

    // 2. Prepare Batch Records
    const notifications = users.map(user => ({
      tenantId,
      recipient: user._id,
      roleRecipient: role,
      title,
      message,
    }));

    // 3. Persist (In a large-scale system, this would be queued via BullMQ)
    return notificationRepository.saveBatch(notifications);
  }

  async getUserFeed(userId, tenantId) {
    return notificationRepository.findByUser(userId, tenantId);
  }
}

module.exports = new NotificationService();
