const httpStatus = require('http-status');
const attendanceService = require('./attendance.service');
const { catchAsync, sendResponse } = require('../../common/utils/apiProxy');

/**
 * Attendance Controller
 * Entry points for faculty marking and student reporting
 */
class AttendanceController {
  markAttendance = catchAsync(async (req, res) => {
    const result = await attendanceService.markAttendance(req.user.id, req.user.tenantId, req.body);
    
    sendResponse(res, {
      statusCode: httpStatus.CREATED,
      success: true,
      message: 'Attendance processed successfully',
      data: result,
    });
  });

  getStudentReport = catchAsync(async (req, res) => {
    // If student is checking, use their ID. If Faculty/Admin, use ID from params.
    const studentId = req.user.role === 'STUDENT' ? req.user.id : req.params.studentId;
    
    const data = await attendanceService.getStudentReport(studentId, req.user.tenantId);
    
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Attendance report generated',
      data,
    });
  });
}

module.exports = new AttendanceController();
