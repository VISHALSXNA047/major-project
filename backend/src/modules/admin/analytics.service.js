const { User } = require('../user/user.model');
const { Attendance, Marks } = require('../academic/academic.model');
const { Assignment } = require('../engagement/engagement.model');

/**
 * Analytics Service
 * Aggregates institutional health metrics for Dashboards
 */
class AnalyticsService {
  async getDashboardStats(user) {
    const { id, role, tenantId } = user;
    const stats = {
      attendance: 0,
      assignments: 0,
      courses: 0,
      gradePoint: 0,
    };

    if (role === 'STUDENT') {
      // 1. Attendance %
      const attendance = await Attendance.aggregate([
        { $match: { studentId: id, tenantId } },
        {
          $group: {
            _id: null,
            present: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } },
            total: { $sum: 1 }
          }
        }
      ]);
      if (attendance.length) {
        stats.attendance = parseFloat(((attendance[0].present / attendance[0].total) * 100).toFixed(1));
      }

      // 2. Pending Assignments
      stats.assignments = await Assignment.countDocuments({ tenantId, deadline: { $gt: new Date() } });

      // 3. Simple Mark Average as Grade Point
      const marks = await Marks.aggregate([
        { $match: { studentId: id, tenantId } },
        { $group: { _id: null, avg: { $avg: '$marks' } } }
      ]);
      if (marks.length) {
        stats.gradePoint = parseFloat((marks[0].avg / 10).toFixed(2));
      }
      
      stats.courses = 6; // Mock or fetch from student profile subjects
    }

    return stats;
  }
}

module.exports = new AnalyticsService();
