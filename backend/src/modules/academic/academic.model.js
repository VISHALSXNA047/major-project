const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, uppercase: true },
    hod: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

departmentSchema.index({ tenantId: 1, code: 1 }, { unique: true });

const subjectSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, uppercase: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
    credits: { type: Number, required: true, min: 1 },
  },
  { timestamps: true }
);

subjectSchema.index({ tenantId: 1, code: 1 }, { unique: true });

const Department = mongoose.model('Department', departmentSchema);
const Subject = mongoose.model('Subject', subjectSchema);

module.exports = { Department, Subject };
