const mongoose = require('mongoose');

const studentProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    registrationNumber: {
      type: String,
      required: true,
      unique: true,
    },
    batch: {
      type: String,
      required: true,
    },
    semester: {
      type: Number,
      default: 1,
    },
    address: {
      type: String,
    },
    phoneNumber: {
      type: String,
    },
    editCount: {
      type: Number,
      default: 0,
    },
    pendingUpdate: {
      type: mongoose.Schema.Types.Mixed, // Stores proposed changes for HOD approval
    },
    isUpdatePending: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const StudentProfile = mongoose.model('StudentProfile', studentProfileSchema);

module.exports = StudentProfile;
