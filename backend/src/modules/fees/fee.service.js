const FeeTransaction = require('./fee.model');

/**
 * Get student balance
 */
const getStudentBalance = async (studentId) => {
  const result = await FeeTransaction.aggregate([
    { $match: { student: studentId } },
    {
      $group: {
        _id: '$student',
        totalPaid: {
          $sum: { $cond: [{ $eq: ['$type', 'FEES_PAYMENT'] }, '$amount', 0] },
        },
        totalFine: {
          $sum: { $cond: [{ $eq: ['$type', 'FINE'] }, '$amount', 0] },
        },
        totalRefund: {
          $sum: { $cond: [{ $eq: ['$type', 'REFUND'] }, '$amount', 0] },
        },
      },
    },
  ]);

  if (result.length === 0) return { totalPaid: 0, totalFine: 0, totalRefund: 0, balance: 0 };

  const data = result[0];
  const totalFeesDue = 50000; // This should come from a FeeStructure model in a real app
  const currentBalance = totalFeesDue + data.totalFine - data.totalPaid + data.totalRefund;

  return {
    ...data,
    totalFeesDue,
    currentBalance,
    status: currentBalance <= 0 ? 'PAID' : (data.totalPaid > 0 ? 'PARTIAL' : 'PENDING'),
  };
};

/**
 * Record transaction
 */
const recordTransaction = async (transactionData) => {
  return FeeTransaction.create(transactionData);
};

module.exports = {
  getStudentBalance,
  recordTransaction,
};
