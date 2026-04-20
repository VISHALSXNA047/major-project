const httpStatus = require('http-status');
const timetableService = require('./timetable.service');
const { catchAsync, sendResponse } = require('../../common/utils/apiProxy');
const { StudentProfile } = require('../user/user.model');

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

  getBatchTimetable = catchAsync(async (req, res) => {
    const { batch } = req.params;
    const data = await timetableService.getDepartmentTimetable(batch, req.user.tenantId);
    
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Batch timetable retrieved',
      data,
    });
  });

  getMyTimetable = catchAsync(async (req, res) => {
    let batch = req.query.batch;
    
    if (!batch && req.user.role === 'STUDENT') {
      const profile = await StudentProfile.findOne({ userId: req.user.id });
      batch = profile?.academicDetails?.batch;
    }

    if (!batch) {
      return sendResponse(res, {
        statusCode: httpStatus.BAD_REQUEST,
        success: false,
        message: 'No batch identifier found for your profile',
      });
    }

    const data = await timetableService.getDepartmentTimetable(batch, req.user.tenantId);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Personal timetable retrieved',
      data,
    });
  });
}

module.exports = new TimetableController();
