const mongoose = require('mongoose');

const facultyProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    employeeId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    department: {
      type: String,
      required: true,
      index: true,
    },
    designation: {
      type: String,
      required: true,
    },
    specialization: [String],
    officeLocation: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

const FacultyProfile = mongoose.model('FacultyProfile', facultyProfileSchema);
module.exports = FacultyProfile;
