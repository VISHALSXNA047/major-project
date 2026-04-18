const httpStatus = require('http-status');
const timetableService = require('./timetable.service');

const createSchedule = async (req, res) => {
  try {
    const schedule = await timetableService.createSchedule(req.body);
    res.status(httpStatus.CREATED).send(schedule);
  } catch (error) {
    res.status(httpStatus.CONFLICT).send({ message: error.message });
  }
};

const getBatchTimetable = async (req, res) => {
  try {
    const { batch } = req.params;
    const timetable = await Timetable.find({ batch }).sort({ dayOfWeek: 1, startTime: 1 });
    res.send(timetable);
  } catch (error) {
    res.status(httpStatus.INTERNAL_SERVER_ERROR).send({ message: error.message });
  }
};

module.exports = {
  createSchedule,
  getBatchTimetable,
};
