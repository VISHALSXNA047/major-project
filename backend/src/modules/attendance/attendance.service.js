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
   * Prevents duplicates via DB Index + Service validation
   */
  async markAttendance(facultyId, tenantId, attendanceData) {
    const formattedRecords = attendanceData.map(record => ({
      ...record,
      tenantId,
      facultyId, // Recording who marked it
    }));

    try {
      return await attendanceRepository.bulkSave(formattedRecords);
    } catch (error) {
      // Handle the case where the whole batch might fail due to duplicates if ordered were true
      // Since ordered is false, we just report the result
      throw new ApiError(httpStatus.PARTIAL_CONTENT, 'Some attendance records already exists for this date/subject/student combination.');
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
}

module.exports = new AttendanceService();
