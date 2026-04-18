const mongoose = require('mongoose');

const studentProfileSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    rollNumber: { type: String, required: true, unique: true, index: true },
    batch: { type: String, required: true, index: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
    editCount: { type: Number, default: 0 },
    approvalRequired: { type: Boolean, default: false },
    pendingData: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

studentProfileSchema.index({ tenantId: 1, rollNumber: 1 }, { unique: true });

const facultyProfileSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    employeeId: { type: String, required: true, unique: true, index: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
    designation: { type: String, required: true },
  },
  { timestamps: true }
);

facultyProfileSchema.index({ tenantId: 1, employeeId: 1 }, { unique: true });

const StudentProfile = mongoose.model('StudentProfile', studentProfileSchema);
const FacultyProfile = mongoose.model('FacultyProfile', facultyProfileSchema);

module.exports = { StudentProfile, FacultyProfile };
