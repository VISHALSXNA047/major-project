const httpStatus = require('http-status');
const feeRepository = require('./fee.repository');
const { ApiError } = require('../../common/utils/apiProxy');

/**
 * Fees Service
 * Logic for processing payments and maintaining real-time financial standing
 */
class FeesService {
  /**
   * Process a payment transaction
   * Automatically updates the overall fee status
   */
  async processPayment(studentId, tenantId, paymentData) {
    const { amount, method } = paymentData;
    
    const feeAccount = await feeRepository.findFeeByStudent(studentId, tenantId);
    if (!feeAccount) {
      throw new ApiError(httpStatus.NOT_FOUND, 'Fee account record for this student not found');
    }

    // 1. Record Transaction
    const transaction = await feeRepository.createTransaction({
      tenantId,
      feeId: feeAccount._id,
      amount,
      method,
      date: new Date(),
    });

    // 2. Update Fee Account
    const newPaidAmount = feeAccount.paidAmount + amount;
    let status = 'partial';
    if (newPaidAmount >= feeAccount.totalAmount) status = 'paid';

    const updatedAccount = await feeRepository.updateFee(feeAccount._id, {
      paidAmount: newPaidAmount,
      status,
    });

    return { account: updatedAccount, transaction };
  }

  async getSummary(studentId, tenantId) {
    const fee = await feeRepository.findFeeByStudent(studentId, tenantId);
    if (!fee) return { fee: null, transactions: [] };
    
    const transactions = await feeRepository.listRecentTransactions(fee._id, tenantId);
    return { fee, transactions };
  }

  async getAllAccounts(tenantId, filter) {
    return feeRepository.listAllAcounts(tenantId, filter);
  }
}

module.exports = new FeesService();
