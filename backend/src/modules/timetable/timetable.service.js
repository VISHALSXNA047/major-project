const httpStatus = require('http-status');
const Timetable = require('./timetable.model');

/**
 * Check for scheduling conflicts
 */
const checkConflict = async (data) => {
  const { faculty, room, batch, dayOfWeek, startTime, endTime } = data;

  const conflict = await Timetable.findOne({
    dayOfWeek,
    $or: [
      // 1. Teacher Conflict: Same teacher at overlapping time
      {
        faculty,
        startTime: { $lt: endTime },
        endTime: { $gt: startTime },
      },
      // 2. Room Conflict: Same room at overlapping time
      {
        room,
        startTime: { $lt: endTime },
        endTime: { $gt: startTime },
      },
      // 3. Batch Conflict: Same student batch at overlapping time
      {
        batch,
        startTime: { $lt: endTime },
        endTime: { $gt: startTime },
      },
    ],
  });

  return conflict;
};

/**
 * Create a new schedule entry
 */
const createSchedule = async (scheduleData) => {
  const conflict = await checkConflict(scheduleData);
  
  if (conflict) {
    let message = 'Conflict detected';
    if (conflict.faculty.toString() === scheduleData.faculty.toString()) {
      message = 'Faculty is already assigned to another class at this time';
    } else if (conflict.room === scheduleData.room) {
      message = 'Room is already occupied by another class at this time';
    } else if (conflict.batch === scheduleData.batch) {
      message = 'Student batch already has a scheduled class at this time';
    }
    throw new Error(message);
  }

  return Timetable.create(scheduleData);
};

module.exports = {
  createSchedule,
};
