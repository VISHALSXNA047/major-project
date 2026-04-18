const httpStatus = require('http-status');
const timetableService = require('./timetable.service');
const { catchAsync, sendResponse } = require('../../common/utils/apiProxy');

/**
 * Timetable Controller
 * Entry points for institutional scheduling and schedule retrieval
 */
class TimetableController {
  createSchedule = catchAsync(async (req, res) => {
    const result = await timetableService.createSchedule(req.user.id, req.user.tenantId, req.body);
    
    sendResponse(res, {
      statusCode: httpStatus.CREATED,
      success: true,
      message: 'Schedule entry created successfully',
      data: result,
    });
  });

  getTimetableByDept = catchAsync(async (req, res) => {
    const { departmentId } = req.params;
    const data = await timetableService.getDepartmentTimetable(departmentId, req.user.tenantId);
    
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Departmental timetable retrieved',
      data,
    });
  });
}

module.exports = new TimetableController();
