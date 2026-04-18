const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    title: { type: String, required: true },
    deadline: { type: Date, required: true },
  },
  { timestamps: true }
);

const submissionSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    assignment: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isLate: { type: Boolean, default: false },
    attachmentUrl: { type: String, required: true },
  },
  { timestamps: true }
);

submissionSchema.index({ tenantId: 1, assignment: 1, student: 1 }, { unique: true });

const Notification = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Assignment = mongoose.model('Assignment', assignmentSchema);
const Submission = mongoose.model('Submission', submissionSchema);

module.exports = { Assignment, Submission };
