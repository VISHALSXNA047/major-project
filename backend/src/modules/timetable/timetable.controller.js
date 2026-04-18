const httpStatus = require('http-status');
const { catchAsync, sendResponse } = require('../../common/utils');
const timetableService = require('./timetable.service');

const addEntry = catchAsync(async (req, res) => {
  const entry = await timetableService.addTimetableEntry(req.body);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'Timetable entry added',
    data: entry,
  });
});

module.exports = {
  addEntry,
};
