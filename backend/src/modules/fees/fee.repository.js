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

  async listRecentTransactions(feeId, tenantId) {
    return Transaction.find({ feeId, tenantId }).sort({ date: -1 }).limit(20);
  }

  // Admin view: List all fee accounts
  async listAllAcounts(tenantId, filter = {}) {
    return Fees.find({ tenantId, ...filter }).populate('studentId', 'email name');
  }
}

module.exports = new FeesRepository();
