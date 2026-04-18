const Attendance = require('./attendance.model');

/**
 * Mark attendance for a student
 * @param {Object} attendanceBody
 * @returns {Promise<Attendance>}
 */
const markAttendance = async (attendanceBody) => {
  return Attendance.create(attendanceBody);
};

/**
 * Get aggregated attendance for a student
 * @param {ObjectId} studentId
 * @returns {Promise<Array>}
 */
const getStudentAttendanceReport = async (studentId) => {
  return Attendance.aggregate([
    { $match: { student: studentId } },
    {
      $group: {
        _id: '$subject',
        totalClasses: { $sum: 1 },
        presentCount: {
          $sum: { $cond: [{ $eq: ['$status', 'PRESENT'] }, 1, 0] },
        },
        absentCount: {
          $sum: { $cond: [{ $eq: ['$status', 'ABSENT'] }, 1, 0] },
        },
      },
    },
    {
      $project: {
        _id: 0,
        subject: '$_id',
        totalClasses: 1,
        presentCount: 1,
        absentCount: 1,
        percentage: {
          $multiply: [{ $divide: ['$presentCount', '$totalClasses'] }, 100],
        },
      },
    },
  ]);
};

module.exports = {
  markAttendance,
  getStudentAttendanceReport,
};
