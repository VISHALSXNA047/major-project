const httpStatus = require('http-status');
const Attendance = require('./attendance.model');
const mongoose = require('mongoose');

/**
 * Bulk insert attendance records
 */
const bulkMarkAttendance = async (facultyId, attendanceList) => {
  const records = attendanceList.map((item) => ({
    ...item,
    faculty: facultyId,
    date: new Date(item.date).setHours(0, 0, 0, 0), // Canonicalize date for consistency
  }));
  
  // Using insertMany with ordered: false to continue if some fail due to unique constraint
  return Attendance.insertMany(records, { ordered: false });
};

/**
 * Calculate Student Attendance Percentage (Overall & Subject-wise)
 */
const getStudentAttendanceStats = async (studentId) => {
  const stats = await Attendance.aggregate([
    { $match: { student: new mongoose.Types.ObjectId(studentId) } },
    {
      $group: {
        _id: '$subject',
        totalClasses: { $sum: 1 },
        presentCount: {
          $sum: { $cond: [{ $in: ['$status', ['PRESENT', 'LATE']] }, 1, 0] },
        },
      },
    },
    {
      $project: {
        subject: '$_id',
        totalClasses: 1,
        presentCount: 1,
        percentage: {
          $multiply: [{ $divide: ['$presentCount', '$totalClasses'] }, 100],
        },
      },
    },
    { $sort: { subject: 1 } },
  ]);

  // Calculate Overall
  const overall = stats.reduce(
    (acc, curr) => {
      acc.totalClasses += curr.totalClasses;
      acc.presentCount += curr.presentCount;
      return acc;
    },
    { totalClasses: 0, presentCount: 0 }
  );

  const overallPercentage = overall.totalClasses > 0 
    ? (overall.presentCount / overall.totalClasses) * 100 
    : 0;

  return {
    overallPercentage: parseFloat(overallPercentage.toFixed(2)),
    subjectWise: stats,
  };
};

module.exports = {
  bulkMarkAttendance,
  getStudentAttendanceStats,
};
