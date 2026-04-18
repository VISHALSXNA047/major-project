const httpStatus = require('http-status');
const assignmentService = require('./assignment.service');
const { catchAsync, sendResponse } = require('../../common/utils/apiProxy');

/**
 * Assignment Controller
 * Entry points for faculty task distribution and student response ingestion
 */
class AssignmentController {
  createAssignment = catchAsync(async (req, res) => {
    const result = await assignmentService.createAssignment(req.user.id, req.user.tenantId, req.body);
    
    sendResponse(res, {
      statusCode: httpStatus.CREATED,
      success: true,
      message: 'Assignment created and distributed',
      data: result,
    });
  });

  submitAssignment = catchAsync(async (req, res) => {
    const { assignmentId } = req.params;
    const result = await assignmentService.submitWork(req.user.id, req.user.tenantId, assignmentId, req.body);
    
    sendResponse(res, {
      statusCode: httpStatus.CREATED,
      success: true,
      message: result.isLate ? 'Submission received (LATE)' : 'Submission received ON TIME',
      data: result,
    });
  });

  listAssignments = catchAsync(async (req, res) => {
    const { subjectId } = req.query;
    const assignments = await assignmentService.getTasks(subjectId, req.user.tenantId);
    
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Assignments retrieved',
      data: assignments,
    });
  });
}

module.exports = new AssignmentController();
