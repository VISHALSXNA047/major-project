const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    hodId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    subjects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Subject' }],
  },
  { timestamps: true }
);

const subjectSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    code: { type: String, required: true },
    departmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
    facultyId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

const attendanceSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    date: { type: Date, required: true },
    status: { type: String, enum: ['present', 'absent'], required: true },
  },
  { timestamps: true }
);
attendanceSchema.index({ tenantId: 1, studentId: 1, subjectId: 1, date: 1 }, { unique: true });

const marksSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    examType: { type: String, required: true },
    marks: { type: Number, required: true, min: 0 },
    isLocked: { type: Boolean, default: false },
  },
  { timestamps: true }
);
marksSchema.index({ tenantId: 1, studentId: 1, subjectId: 1, examType: 1 }, { unique: true });

const timetableSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    departmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    facultyId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    room: { type: String, required: true },
    batch: { type: String, required: true },
    day: { type: String, enum: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'], required: true },
    timeSlot: { type: String, required: true },
  },
  { timestamps: true }
);
timetableSchema.index({ tenantId: 1, facultyId: 1, day: 1, timeSlot: 1 }, { unique: true });

module.exports = {
  Department: mongoose.model('Department', departmentSchema),
  Subject: mongoose.model('Subject', subjectSchema),
  Attendance: mongoose.model('Attendance', attendanceSchema),
  Marks: mongoose.model('Marks', marksSchema),
  Timetable: mongoose.model('Timetable', timetableSchema),
};
