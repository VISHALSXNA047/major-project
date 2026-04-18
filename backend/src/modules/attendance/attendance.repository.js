const { Attendance } = require('../academic/operations.model');

/**
 * Attendance Repository
 * Handling high-volume participation data
 */
class AttendanceRepository {
  /**
   * Bulk insert with duplicate omission
   */
  async bulkSave(records) {
    // Using ordered: false ensures that if one record is a duplicate (DB unique index), 
    // the rest are still processed.
    return Attendance.insertMany(records, { ordered: false });
  }

  async findByStudent(studentId, tenantId) {
    return Attendance.find({ student: studentId, tenantId });
  }

  async getAggregateStats(studentId, tenantId) {
    return Attendance.aggregate([
      { $match: { student: studentId, tenantId } },
      {
        $group: {
          _id: '$subject',
          totalClasses: { $sum: 1 },
          presentCount: {
            $sum: { $cond: [{ $eq: ['$status', 'PRESENT'] }, 1, 0] },
          },
        },
      },
    ]);
  }
}

module.exports = new AttendanceRepository();
