const mongoose = require('mongoose');

const feeSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    totalAmount: { type: Number, required: true },
    paidAmount: { type: Number, default: 0 },
    status: { type: String, enum: ['paid', 'pending', 'partial'], default: 'pending' },
  },
  { timestamps: true }
);

const transactionSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    feeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Fees', required: true },
    amount: { type: Number, required: true },
    date: { type: Date, default: Date.now },
    method: { type: String, required: true },
  },
  { timestamps: true }
);

const assignmentSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    facultyId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    deadline: { type: Date, required: true },
  },
  { timestamps: true }
);

const submissionSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    assignmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment', required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    fileUrl: { type: String, required: true },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const notificationSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    targetRole: { type: String, enum: ['ADMIN', 'HOD', 'FACULTY', 'STUDENT', 'ALL'] },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

const auditLogSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    action: { type: String, required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    module: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

module.exports = {
  Fees: mongoose.model('Fees', feeSchema),
  Transaction: mongoose.model('Transaction', transactionSchema),
  Assignment: mongoose.model('Assignment', assignmentSchema),
  Submission: mongoose.model('Submission', submissionSchema),
  Notification: mongoose.model('Notification', notificationSchema),
  AuditLog: mongoose.model('AuditLog', auditLogSchema),
};
