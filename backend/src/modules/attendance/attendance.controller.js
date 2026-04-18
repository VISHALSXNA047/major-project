const httpStatus = require('http-status');
const attendanceService = require('./attendance.service');

const markAttendance = async (req, res) => {
  try {
    const result = await attendanceService.bulkMarkAttendance(req.user.id, req.body);
    res.status(httpStatus.CREATED).send({ 
      success: true, 
      count: result.length,
      message: 'Attendance processed successfully' 
    });
  } catch (error) {
    // Some records might fail due to unique constraint, but insertMany(ordered: false) handles others
    res.status(httpStatus.PARTIAL_CONTENT).send({ 
      success: false, 
      message: error.message,
      detail: 'Ensure no duplicate marking for the same student on this date.'
    });
  }
};

const getReport = async (req, res) => {
  try {
    const studentId = req.user.role === 'STUDENT' ? req.user.id : req.params.studentId;
    
    if (!studentId) {
      return res.status(httpStatus.BAD_REQUEST).send({ message: 'Student ID is required' });
    }

    const stats = await attendanceService.getStudentAttendanceStats(studentId);
    res.send(stats);
  } catch (error) {
    res.status(httpStatus.INTERNAL_SERVER_ERROR).send({ message: error.message });
  }
};

module.exports = {
  markAttendance,
  getReport,
};
