const mongoose = require('mongoose');

const feeTransactionSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    type: {
      type: String,
      enum: ['FEES_PAYMENT', 'FINE', 'REFUND'],
      required: true,
    },
    method: {
      type: String, // 'CASH', 'ONLINE', 'BANK_TRANSFER'
    },
    transactionId: {
      type: String,
      unique: true,
      sparse: true,
    },
    description: {
      type: String,
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const FeeTransaction = mongoose.model('FeeTransaction', feeTransactionSchema);

module.exports = FeeTransaction;
