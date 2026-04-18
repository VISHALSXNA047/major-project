const httpStatus = require('http-status');
const feeService = require('./fee.service');

const getMySummary = async (req, res) => {
  try {
    const summary = await feeService.getStudentFinancialSummary(req.user.id);
    res.send(summary);
  } catch (error) {
    res.status(httpStatus.INTERNAL_SERVER_ERROR).send({ message: error.message });
  }
};

const getStudentSummaryAdmin = async (req, res) => {
  try {
    const summary = await feeService.getStudentFinancialSummary(req.params.studentId);
    res.send(summary);
  } catch (error) {
    res.status(httpStatus.INTERNAL_SERVER_ERROR).send({ message: error.message });
  }
};

const addTransaction = async (req, res) => {
  try {
    const transaction = await feeService.recordTransaction(req.user.id, req.body);
    res.status(httpStatus.CREATED).send(transaction);
  } catch (error) {
    res.status(httpStatus.BAD_REQUEST).send({ message: error.message });
  }
};

module.exports = {
  getMySummary,
  getStudentSummaryAdmin,
  addTransaction,
};
