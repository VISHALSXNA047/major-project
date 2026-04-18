const httpStatus = require('http-status');
const marksService = require('./marks.service');

const addMarks = async (req, res) => {
  try {
    const marks = await marksService.saveMarks(req.user.id, req.body);
    res.status(httpStatus.CREATED).send(marks);
  } catch (error) {
    res.status(httpStatus.BAD_REQUEST).send({ message: error.message });
  }
};

const overrideMarks = async (req, res) => {
  try {
    const marks = await marksService.overrideMarks(req.user.id, req.params.marksId, req.body);
    res.send({ message: 'Administrative override successful', data: marks });
  } catch (error) {
    res.status(httpStatus.BAD_REQUEST).send({ message: error.message });
  }
};

module.exports = {
  addMarks,
  overrideMarks,
};
