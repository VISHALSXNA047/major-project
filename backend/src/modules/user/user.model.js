const mongoose = require('mongoose');
const validator = require('validator');

const userSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      validate(value) { if (!validator.isEmail(value)) throw new Error('Invalid email'); },
    },
    password: { type: String, required: true, minlength: 8 },
    role: { type: String, enum: ['ADMIN', 'HOD', 'FACULTY', 'STUDENT'], required: true },
    status: { type: String, enum: ['ACTIVE', 'SUSPENDED'], default: 'ACTIVE' },
    profileRef: { type: mongoose.Schema.Types.ObjectId, refPath: 'roleProfileModel' },
    roleProfileModel: { type: String, enum: ['StudentProfile', 'FacultyProfile'] },
  },
  { timestamps: true }
);

userSchema.index({ tenantId: 1, email: 1 }, { unique: true });

const studentProfileSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    rollNumber: { type: String, required: true, unique: true, index: true },
    departmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
    academicDetails: {
      semester: { type: Number, default: 1 },
      batch: String,
      cgpa: { type: Number, default: 0 }
    },
    editCount: { type: Number, default: 0 },
    approvalStatus: { type: String, enum: ['NONE', 'PENDING', 'APPROVED', 'REJECTED'], default: 'NONE' },
    pendingData: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

const facultyProfileSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    departmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
    subjects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Subject' }],
    designation: { type: String, required: true },
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);
const StudentProfile = mongoose.model('StudentProfile', studentProfileSchema);
const FacultyProfile = mongoose.model('FacultyProfile', facultyProfileSchema);

module.exports = { User, StudentProfile, FacultyProfile };
