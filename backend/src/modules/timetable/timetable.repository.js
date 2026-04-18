const { Timetable } = require('../academic/operations.model');

/**
 * Timetable Repository
 * Optimized DB queries for resource scheduling
 */
class TimetableRepository {
  async save(scheduleData) {
    return Timetable.create(scheduleData);
  }

  /**
   * Complex conflict check across three dimensions
   */
  async findConflicts(tenantId, day, timeSlot, { faculty, room, batch }) {
    return Timetable.findOne({
      tenantId,
      day,
      timeSlot,
      $or: [
        { faculty },
        { room },
        { batch },
      ],
    });
  }

  async findByDepartment(departmentId, tenantId) {
    return Timetable.find({ department: departmentId, tenantId })
      .populate('faculty', 'name')
      .populate('subject', 'name code');
  }
}

module.exports = new TimetableRepository();
