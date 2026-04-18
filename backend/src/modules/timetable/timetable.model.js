const mongoose = require('mongoose');

const timetableSchema = new mongoose.Schema(
  {
    faculty: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    subject: {
      type: String,
      required: true,
    },
    room: {
      type: String,
      required: true,
      index: true,
    },
    batch: {
      type: String, // e.g., 'CS-A', 'ME-B'
      required: true,
      index: true,
    },
    dayOfWeek: {
      type: String,
      enum: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'],
      required: true,
    },
    startTime: {
      type: Number, // Minutes from midnight (e.g., 9:00 AM = 540)
      required: true,
    },
    endTime: {
      type: Number, // Minutes from midnight (e.g., 10:00 AM = 600)
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for faster conflict lookups
timetableSchema.index({ dayOfWeek: 1, startTime: 1, endTime: 1 });

const Timetable = mongoose.model('Timetable', timetableSchema);
module.exports = Timetable;
