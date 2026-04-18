const httpStatus = require('http-status');
const Timetable = require('./timetable.model');
const { ApiError } = require('../../common/utils');

/**
 * Check for scheduling conflicts
 */
const checkConflict = async (scheduleData) => {
  const { faculty, room, dayOfWeek, startTime, endTime, batch } = scheduleData;

  // Find any record that overlaps with the proposed time slot on the same day
  const conflict = await Timetable.findOne({
    dayOfWeek,
    $or: [
      // 1. Same Faculty at same time
      { faculty, startTime: { $lt: endTime }, endTime: { $gt: startTime } },
      // 2. Same Room at same time
      { room, startTime: { $lt: endTime }, endTime: { $gt: startTime } },
      // 3. Same Batch at same time
      { batch, startTime: { $lt: endTime }, endTime: { $gt: startTime } },
    ],
  });

  return conflict;
};

/**
 * Add timetable entry
 */
const addTimetableEntry = async (scheduleData) => {
  const conflict = await checkConflict(scheduleData);
  if (conflict) {
    let message = 'Scheduling conflict detected';
    if (conflict.faculty.toString() === scheduleData.faculty.toString()) message = 'Faculty already assigned to another class at this time';
    else if (conflict.room === scheduleData.room) message = 'Room already occupied at this time';
    else if (conflict.batch === scheduleData.batch) message = 'Batch already has a class scheduled at this time';
    
    throw new ApiError(httpStatus.CONFLICT, message);
  }

  return Timetable.create(scheduleData);
};

module.exports = {
  addTimetableEntry,
};
