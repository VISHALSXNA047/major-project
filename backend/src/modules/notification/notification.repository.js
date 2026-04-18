const mongoose = require('mongoose');

// Note: Re-using the engagement schema logic if applicable, otherwise defining inline if specialized
const notificationSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    roleRecipient: { type: String, enum: ['ADMIN', 'HOD', 'FACULTY', 'STUDENT', 'ALL'] },
    title: { type: String, required: true },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Notification = mongoose.model('Notification', notificationSchema);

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
    return Notification.find({ recipient: userId, tenantId }).sort({ createdAt: -1 }).limit(50);
  }
}

module.exports = new NotificationRepository();
