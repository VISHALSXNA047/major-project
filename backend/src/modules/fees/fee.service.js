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
    await feeRepository.createTransaction({
      tenantId,
      student: studentId,
      amount,
      method,
    });

    // 2. Update Fee Account
    const newPaidAmount = feeAccount.paidAmount + amount;
    let status = 'PARTIAL';
    if (newPaidAmount >= feeAccount.totalAmount) status = 'PAID';

    return feeRepository.updateFee(feeAccount.id, {
      paidAmount: newPaidAmount,
      status,
    });
  }

  async getSummary(studentId, tenantId) {
    const fee = await feeRepository.findFeeByStudent(studentId, tenantId);
    const transactions = await feeRepository.listRecentTransactions(studentId, tenantId);
    return { fee, transactions };
  }
}

module.exports = new FeesService();
