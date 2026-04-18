const httpStatus = require('http-status');
const assignmentService = require('./assignment.service');
const Assignment = require('./assignment.model');

const createAssignment = async (req, res) => {
  try {
    const assignment = await assignmentService.createAssignment(req.user.id, req.body);
    res.status(httpStatus.CREATED).send(assignment);
  } catch (error) {
    res.status(httpStatus.BAD_REQUEST).send({ message: error.message });
  }
};

const submitAssignment = async (req, res) => {
  try {
    const submission = await assignmentService.submitAssignment(req.user.id, req.params.assignmentId, req.body);
    res.status(httpStatus.CREATED).send(submission);
  } catch (error) {
    res.status(httpStatus.BAD_REQUEST).send({ message: error.message });
  }
};

const listAssignments = async (req, res) => {
  try {
    const { subject } = req.query;
    const filter = subject ? { subject } : {};
    const assignments = await Assignment.find(filter).sort({ deadline: 1 });
    res.send(assignments);
  } catch (error) {
    res.status(httpStatus.INTERNAL_SERVER_ERROR).send({ message: error.message });
  }
};

module.exports = {
  createAssignment,
  submitAssignment,
  listAssignments,
};
