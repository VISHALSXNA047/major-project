const httpStatus = require('http-status');
const { catchAsync, sendResponse } = require('../../common/utils');
const Assignment = require('./assignment.model');
const Submission = require('./submission.model');

const createAssignment = catchAsync(async (req, res) => {
  const assignment = await Assignment.create({
    ...req.body,
    faculty: req.user.id,
  });
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'Assignment created successfully',
    data: assignment,
  });
});

const submitAssignment = catchAsync(async (req, res) => {
  const assignment = await Assignment.findById(req.params.assignmentId);
  if (!assignment) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Assignment not found');
  }

  const isLate = new Date() > new Date(assignment.deadline);
  
  const submission = await Submission.create({
    assignment: req.params.assignmentId,
    student: req.user.id,
    content: req.body.content,
    isLate,
  });

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: isLate ? 'Submitted late' : 'Submitted on time',
    data: submission,
  });
});

module.exports = {
  createAssignment,
  submitAssignment,
};
