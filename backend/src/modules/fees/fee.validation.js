const { z } = require('zod');

const addTransaction = z.object({
  body: z.object({
    student: z.string().regex(/^[0-9a-fA-F]{24}$/),
    amount: z.number().positive(),
    type: z.enum(['FEES_DUE', 'PAYMENT', 'FINE', 'REFUND']),
    method: z.string().optional(),
    description: z.string().optional(),
  }),
});

module.exports = {
  addTransaction,
};
