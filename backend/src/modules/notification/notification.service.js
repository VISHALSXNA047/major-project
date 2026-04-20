const notificationRepository = require('./notification.repository');

/**
 * Notification Service
 * Business logic for institutional alerts and role-based broadcasts
 */
class NotificationService {
  /**
   * Create a single broadcast notification
   */
  async createNotification(tenantId, adminId, data) {
    return notificationRepository.save({
      ...data,
      tenantId,
      createdBy: adminId
    });
  }

  /**
   * Get Feed for User
   * Returns notifications matching their role or aimed at ALL
   */
  async getUserFeed(user, tenantId) {
    const filter = {
      targetRole: { $in: [user.role, 'ALL'] }
    };
    
    const notifications = await notificationRepository.findByFilter(filter, tenantId);
    
    // Map to include 'isRead' locally for the user
    return notifications.map(n => {
      const doc = n.toObject();
      return {
        ...doc,
        isRead: doc.readBy.some(id => id.toString() === user.id.toString())
      };
    });
  }

  async markRead(notificationId, userId) {
    return notificationRepository.markAsRead(notificationId, userId);
  }
}

module.exports = new NotificationService();
