const { z } = require('zod');

const addTransaction = z.object({
  body: z.object({
    studentId: z.string().regex(/^[0-9a-fA-F]{24}$/),
    amount: z.number().positive(),
    method: z.enum(['CASH', 'TRANSFER', 'CARD', 'ONLINE']),
  }),
});

module.exports = {
  addTransaction,
};
