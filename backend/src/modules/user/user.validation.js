const { z } = require('zod');

const updateStudentProfile = z.object({
  body: z.object({
    phoneNumber: z.string().optional(),
    address: z.string().optional(),
    semester: z.number().optional(),
  }),
});

const approveUpdate = z.object({
  params: z.object({
    studentId: z.string().regex(/^[0-9a-fA-F]{24}$/),
  }),
  body: z.object({
    approved: z.boolean(),
  }),
});

module.exports = {
  updateStudentProfile,
  approveUpdate,
};
