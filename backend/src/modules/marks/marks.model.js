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
      type: String,
      required: true,
      index: true,
    },
    examType: {
      type: String, // e.g., 'MIDTERM', 'FINAL', 'SESSIONAL'
      required: true,
    },
    score: {
      type: Number,
      required: true,
    },
    maxScore: {
      type: Number,
      required: true,
    },
    markedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isLocked: {
      type: Boolean,
      default: true, // Once saved, it's immutable by default for faculty
    },
  },
  {
    timestamps: true,
  }
);

const Marks = mongoose.model('Marks', marksSchema);

module.exports = Marks;
