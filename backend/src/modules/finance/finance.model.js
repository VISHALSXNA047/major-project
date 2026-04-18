const mongoose = require('mongoose');

const feeSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    totalAmount: { type: Number, required: true, min: 0 },
    paidAmount: { type: Number, default: 0, min: 0 },
    status: { 
      type: String, 
      enum: ['PAID', 'PENDING', 'PARTIAL'], 
      default: 'PENDING' 
    },
  },
  { timestamps: true }
);

feeSchema.index({ tenantId: 1, student: 1 }, { unique: true });

const transactionSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true, min: 1 },
    method: { type: String, enum: ['CASH', 'ONLINE'], required: true },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

transactionSchema.index({ tenantId: 1, student: 1 });

const Fee = mongoose.model('Fee', feeSchema);
const Transaction = mongoose.model('Transaction', transactionSchema);

module.exports = { Fee, Transaction };
