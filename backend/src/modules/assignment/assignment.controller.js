const httpStatus = require('http-status');
const assignmentService = require('./assignment.service');
const { catchAsync, sendResponse } = require('../../common/utils/apiProxy');

/**
 * Assignment Controller
 */
class AssignmentController {
  createAssignment = catchAsync(async (req, res) => {
    const result = await assignmentService.createAssignment(req.user.id, req.user.tenantId, req.body);
    sendResponse(res, {
      statusCode: httpStatus.CREATED,
      success: true,
      data: result,
    });
  });

  submitAssignment = catchAsync(async (req, res) => {
    const { assignmentId } = req.params;
    const result = await assignmentService.submitWork(req.user.id, req.user.tenantId, assignmentId, req.body);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      data: result,
    });
  });

  getStudentDashboard = catchAsync(async (req, res) => {
    const data = await assignmentService.getStudentTasks(req.user.id, req.user.tenantId);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      data,
    });
  });

  getSubmissions = catchAsync(async (req, res) => {
    const { assignmentId } = req.params;
    const data = await assignmentService.getAssignmentSubmissions(assignmentId, req.user.tenantId);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      data,
    });
  });
}

module.exports = new AssignmentController();
