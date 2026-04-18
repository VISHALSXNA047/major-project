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
      enum: ['FEES_DUE', 'PAYMENT', 'FINE', 'REFUND'],
      required: true,
      index: true,
    },
    method: {
      type: String, // 'CASH', 'ONLINE', 'BANK_TRANSFER'
    },
    transactionId: {
      type: String,
      unique: true,
      sparse: true,
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    description: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

const FeeTransaction = mongoose.model('FeeTransaction', feeTransactionSchema);
module.exports = FeeTransaction;
