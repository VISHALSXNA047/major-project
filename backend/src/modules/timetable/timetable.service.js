const httpStatus = require('http-status');
const timetableRepository = require('./timetable.repository');
const { ApiError } = require('../../common/utils/apiProxy');

/**
 * Timetable Service
 * Logic for secure and conflict-free institutional scheduling
 */
class TimetableService {
  /**
   * Create Schedule Entry
   * Validates Resource availability: Faculty, Room, and Batch
   */
  async createSchedule(adminId, tenantId, scheduleData) {
    const { facultyId, room, batch, day, timeSlot } = scheduleData;

    // Core Business Rule: Prevent Overlaps
    const conflict = await timetableRepository.findConflicts(tenantId, day, timeSlot, { facultyId, room, batch });
    
    if (conflict) {
      let resource = 'Resource';
      if (conflict.facultyId && conflict.facultyId.toString() === facultyId) resource = 'Faculty member';
      else if (conflict.room === room) resource = 'Classroom';
      else if (conflict.batch === batch) resource = 'Student batch';
      
      throw new ApiError(httpStatus.CONFLICT, `${resource} is already scheduled at this time slot on ${day}`);
    }

    return timetableRepository.save({
      ...scheduleData,
      tenantId,
      createdBy: adminId
    });
  }

  async getBatchTimetable(batch, tenantId) {
    return timetableRepository.findByBatch(batch, tenantId);
  }

  async getFacultyTimetable(facultyId, tenantId) {
    return timetableRepository.findByFaculty(facultyId, tenantId);
  }
}

module.exports = new TimetableService();
