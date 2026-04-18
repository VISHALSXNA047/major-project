const { Notification } = require('../engagement/engagement.model');

/**
 * Notification Repository
 * Managing institutional alert persistence and delivery state
 */
class NotificationRepository {
  async save(data) {
    return Notification.create(data);
  }

  async saveBatch(records) {
    return Notification.insertMany(records);
  }

  async findByUser(userId, tenantId) {
    // Note: Engagement schema uses targetRole or specific logic. 
    // This query might need to be role-aware depending on implementation.
    return Notification.find({ tenantId }).sort({ createdAt: -1 }).limit(50);
  }
}

module.exports = new NotificationRepository();
