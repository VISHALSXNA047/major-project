const mongoose = require('mongoose');

const marksSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    subject: {
      type: String, // Subject ID/Slug
      required: true,
      index: true,
    },
    examType: {
      type: String, // 'MIDTERM', 'FINAL', 'SESSIONAL'
      required: true,
      index: true,
    },
    marksObtained: {
      type: Number,
      required: true,
    },
    maxMarks: {
      type: Number,
      required: true,
    },
    isLocked: {
      type: Boolean,
      default: false,
    },
    markedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Ensure unique entry for student per subject per exam type
marksSchema.index({ student: 1, subject: 1, examType: 1 }, { unique: true });

const Marks = mongoose.model('Marks', marksSchema);
module.exports = Marks;
