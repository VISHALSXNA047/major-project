const httpStatus = require('http-status');
const marksService = require('./marks.service');
const { catchAsync, sendResponse } = require('../../common/utils/apiProxy');

/**
 * Marks Controller
 * Standardized endpoints for scoring and administrative corrections
 */
class MarksController {
  addMarks = catchAsync(async (req, res) => {
    const marks = await marksService.addMarks(req.user.id, req.user.tenantId, req.body);
    
    sendResponse(res, {
      statusCode: httpStatus.CREATED,
      success: true,
      message: 'Marks added and locked successfully',
      data: marks,
    });
  });

  overrideMarks = catchAsync(async (req, res) => {
    const { marksId } = req.params;
    const { marksObtained, reason } = req.body;
    
    const result = await marksService.adminOverride(req.user.id, req.user.tenantId, marksId, { marksObtained, reason });
    
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Administrative override performed and audited',
      data: result,
    });
  });

  getMarksReport = catchAsync(async (req, res) => {
    const studentId = req.user.role === 'STUDENT' ? req.user.id : req.params.studentId;
    const marks = await marksService.getStudentMarks(studentId, req.user.tenantId);
    
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Marks report retrieved',
      data: marks,
    });
  });
}

module.exports = new MarksController();
