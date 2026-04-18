const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    date: { type: Date, required: true },
    status: { type: String, enum: ['PRESENT', 'ABSENT'], required: true },
  },
  { timestamps: true }
);

// Prevent duplicate entries: 1 student, 1 subject, 1 day
attendanceSchema.index({ tenantId: 1, student: 1, subject: 1, date: 1 }, { unique: true });

const marksSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    marksObtained: { type: Number, required: true, min: 0 },
    maxMarks: { type: Number, required: true, min: 1 },
    isLocked: { type: Boolean, default: false },
  },
  { timestamps: true }
);

marksSchema.index({ tenantId: 1, student: 1, subject: 1 }, { unique: true });

const timetableSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    room: { type: String, required: true },
    day: { type: String, enum: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'], required: true },
    timeSlot: { type: String, required: true }, // e.g., '09:00-10:00'
  },
  { timestamps: true }
);

timetableSchema.index({ tenantId: 1, faculty: 1, day: 1, timeSlot: 1 }, { unique: true });

const Attendance = mongoose.model('Attendance', attendanceSchema);
const Marks = mongoose.model('Marks', marksSchema);
const Timetable = mongoose.model('Timetable', timetableSchema);

module.exports = { Attendance, Marks, Timetable };
