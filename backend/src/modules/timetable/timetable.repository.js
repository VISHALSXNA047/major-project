const { Timetable } = require('../academic/academic.model');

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
  async findConflicts(tenantId, day, timeSlot, { facultyId, room, batch }) {
    return Timetable.findOne({
      tenantId,
      day,
      timeSlot,
      $or: [
        { facultyId },
        { room },
        { batch },
      ],
    });
  }

  async findByBatch(batch, tenantId) {
    return Timetable.find({ batch, tenantId })
      .populate('facultyId', 'email')
      .populate('subjectId', 'name code');
  }

  async findByFaculty(facultyId, tenantId) {
    return Timetable.find({ facultyId, tenantId })
      .populate('subjectId', 'name code');
  }
}

module.exports = new TimetableRepository();
