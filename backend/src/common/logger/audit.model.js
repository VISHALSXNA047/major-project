const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    module: {
      type: String,
      required: true,
      index: true,
      default: 'MARKS',
    },
    action: {
      type: String, // 'CREATE', 'UPDATE', 'OVERRIDE'
      required: true,
    },
    recordId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    oldData: {
      type: mongoose.Schema.Types.Mixed,
    },
    newData: {
      type: mongoose.Schema.Types.Mixed,
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    reason: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

const AuditLog = mongoose.model('AuditLog', auditLogSchema);
module.exports = AuditLog;
