const { Fee, Transaction } = require('../finance/finance.model');

/**
 * Fees Repository
 * Safe DB operations for financial ledger maintenance
 */
class FeesRepository {
  async findFeeByStudent(studentId, tenantId) {
    return Fee.findOne({ student: studentId, tenantId });
  }

  async updateFee(id, update) {
    return Fee.findByIdAndUpdate(id, update, { new: true });
  }

  async createTransaction(transactionData) {
    return Transaction.create(transactionData);
  }

  async listRecentTransactions(studentId, tenantId) {
    return Transaction.find({ student: studentId, tenantId }).sort({ createdAt: -1 }).limit(10);
  }
}

module.exports = new FeesRepository();
