const { Notification } = require('../engagement/engagement.model');

/**
 * Notification Repository
 * Managing institutional alert persistence and delivery state
 */
class NotificationRepository {
  async save(data) {
    return Notification.create(data);
  }

  async findByFilter(filter, tenantId) {
    return Notification.find({ ...filter, tenantId })
      .sort({ createdAt: -1 })
      .limit(50);
  }

  async findById(id) {
    return Notification.findById(id);
  }

  async markAsRead(id, userId) {
    return Notification.findByIdAndUpdate(
      id,
      { $addToSet: { readBy: userId } },
      { new: true }
    );
  }

  async delete(id) {
    return Notification.findByIdAndDelete(id);
  }
}

module.exports = new NotificationRepository();
