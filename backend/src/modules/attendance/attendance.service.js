const httpStatus = require('http-status');
const attendanceRepository = require('./attendance.repository');
const { ApiError } = require('../../common/utils/apiProxy');

/**
 * Attendance Service
 * Business logic for participation tracking and reporting
 */
class AttendanceService {
  /**
   * Mark Attendance (Faculty only)
   */
  async markAttendance(facultyId, tenantId, attendanceData) {
    const formattedRecords = attendanceData.map(record => ({
      studentId: record.student,
      subjectId: record.subject,
      date: record.date,
      status: record.status,
      tenantId,
      facultyId,
    }));

    try {
      return await attendanceRepository.bulkSave(formattedRecords);
    } catch (error) {
      // In bulk insert with ordered:false, Mongoose throws error if any unique constraint fails
      // We can eat this error or return success. Usually, overwrite is better but here we just prevent duplicates.
      if (error.name === 'BulkWriteError' || error.code === 11000) {
        return { message: 'Attendance processed (duplicates skipped)' };
      }
      throw error;
    }
  }

  /**
   * Get Student Attendance Report
   */
  async getStudentReport(studentId, tenantId) {
    const stats = await attendanceRepository.getAggregateStats(studentId, tenantId);
    
    const subjectWise = stats.map(s => ({
      subjectId: s._id,
      percentage: (s.presentCount / s.totalClasses) * 100,
      present: s.presentCount,
      total: s.totalClasses
    }));

    const overall = subjectWise.reduce((acc, curr) => {
      acc.present += curr.present;
      acc.total += curr.total;
      return acc;
    }, { present: 0, total: 0 });

    const overallPercentage = overall.total > 0 ? (overall.present / overall.total) * 100 : 0;

    return {
      overallPercentage: parseFloat(overallPercentage.toFixed(2)),
      subjectWise
    };
  }

  /**
   * Get Attendance for a specific day and subject (for Faculty review)
   */
  async getDailyAttendance(subjectId, date, tenantId) {
    return attendanceRepository.findBySubjectAndDate(subjectId, date, tenantId);
  }
}

module.exports = new AttendanceService();
