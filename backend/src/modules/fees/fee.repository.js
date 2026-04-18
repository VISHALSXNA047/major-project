const { Fees, Transaction } = require('../engagement/engagement.model');

/**
 * Fees Repository
 * Safe DB operations for financial ledger maintenance
 */
class FeesRepository {
  async findFeeByStudent(studentId, tenantId) {
    return Fees.findOne({ studentId, tenantId });
  }

  async updateFee(id, update) {
    return Fees.findByIdAndUpdate(id, update, { new: true });
  }

  async createTransaction(transactionData) {
    return Transaction.create(transactionData);
  }

  async listRecentTransactions(studentId, tenantId) {
    // Note: Transaction schema uses feeId to link. 
    // This query might need refinement depending on how we group transactions.
    return Transaction.find({ tenantId }).sort({ createdAt: -1 }).limit(10);
  }
}

module.exports = new FeesRepository();
