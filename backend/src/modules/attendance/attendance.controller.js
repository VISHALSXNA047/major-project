const httpStatus = require('http-status');
const { catchAsync, sendResponse } = require('../../common/utils');
const attendanceService = require('./attendance.service');

const markAttendance = catchAsync(async (req, res) => {
  const attendance = await attendanceService.markAttendance({
    ...req.body,
    markedBy: req.user.id,
  });
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'Attendance marked successfully',
    data: attendance,
  });
});

const getMyAttendanceReport = catchAsync(async (req, res) => {
  const report = await attendanceService.getStudentAttendanceReport(req.user.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Attendance report fetched successfully',
    data: report,
  });
});

const getStudentAttendanceReport = catchAsync(async (req, res) => {
  const report = await attendanceService.getStudentAttendanceReport(req.params.studentId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Attendance report fetched successfully',
    data: report,
  });
});

module.exports = {
  markAttendance,
  getMyAttendanceReport,
  getStudentAttendanceReport,
};
