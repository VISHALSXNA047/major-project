const FeeTransaction = require('./fee.model');
const mongoose = require('mongoose');

/**
 * Calculate Student Financial Summary & Status
 */
const getStudentFinancialSummary = async (studentId) => {
  const summary = await FeeTransaction.aggregate([
    { $match: { student: new mongoose.Types.ObjectId(studentId) } },
    {
      $group: {
        _id: '$student',
        totalDue: {
          $sum: { $cond: [{ $in: ['$type', ['FEES_DUE', 'FINE']] }, '$amount', 0] },
        },
        totalPaid: {
          $sum: { $cond: [{ $eq: ['$type', 'PAYMENT'] }, '$amount', 0] },
        },
        totalRefunded: {
          $sum: { $cond: [{ $eq: ['$type', 'REFUND'] }, '$amount', 0] },
        },
      },
    },
  ]);

  if (summary.length === 0) {
    return { totalDue: 0, totalPaid: 0, balance: 0, status: 'PAID' };
  }

  const { totalDue, totalPaid, totalRefunded } = summary[0];
  const netDue = totalDue - totalRefunded;
  const balance = netDue - totalPaid;

  let status = 'PENDING';
  if (balance <= 0) status = 'PAID';
  else if (totalPaid > 0) status = 'PARTIAL';

  return {
    totalDue: netDue,
    totalPaid,
    balance: balance > 0 ? balance : 0,
    status,
  };
};

/**
 * Record a new transaction
 */
const recordTransaction = async (performedBy, transactionData) => {
  return FeeTransaction.create({
    ...transactionData,
    performedBy,
  });
};

module.exports = {
  getStudentFinancialSummary,
  recordTransaction,
};
