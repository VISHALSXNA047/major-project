const { Attendance } = require('../academic/academic.model');

/**
 * Attendance Repository
 * Handling high-volume participation data
 */
class AttendanceRepository {
  /**
   * Bulk insert with duplicate omission
   */
  async bulkSave(records) {
    // Normalizing status to lowercase for DB consistency
    const normalizedRecords = records.map(r => ({
      ...r,
      status: r.status.toLowerCase()
    }));
    return Attendance.insertMany(normalizedRecords, { ordered: false });
  }

  async findByStudent(studentId, tenantId) {
    return Attendance.find({ studentId, tenantId }).populate('subjectId', 'name code');
  }

  async getAggregateStats(studentId, tenantId) {
    return Attendance.aggregate([
      { $match: { studentId, tenantId } },
      {
        $group: {
          _id: '$subjectId',
          totalClasses: { $sum: 1 },
          presentCount: {
            $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] },
          },
        },
      },
    ]);
  }

  // Admin/Faculty view: Get attendance for a specific subject and date
  async findBySubjectAndDate(subjectId, date, tenantId) {
    return Attendance.find({ subjectId, date, tenantId }).populate('studentId', 'email');
  }
}

module.exports = new AttendanceRepository();
