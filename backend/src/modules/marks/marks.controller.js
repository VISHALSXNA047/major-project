const httpStatus = require('http-status');
const { catchAsync, sendResponse } = require('../../common/utils');
const marksService = require('./marks.service');

const saveMarks = catchAsync(async (req, res) => {
  const marks = await marksService.saveMarks(req.body, req.user.id);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'Marks saved successfully',
    data: marks,
  });
});

const overrideMarks = catchAsync(async (req, res) => {
  const { reason, ...updateData } = req.body;
  const marks = await marksService.overrideMarks(req.params.marksId, updateData, req.user.id, reason);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Marks overridden by Admin',
    data: marks,
  });
});

module.exports = {
  saveMarks,
  overrideMarks,
};
