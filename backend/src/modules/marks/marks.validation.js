const { z } = require('zod');

const addMarks = z.object({
  body: z.object({
    student: z.string().regex(/^[0-9a-fA-F]{24}$/),
    subject: z.string(),
    examType: z.string(),
    marksObtained: z.number().min(0),
    maxMarks: z.number().min(1),
  }),
});

const overrideMarks = z.object({
  params: z.object({
    marksId: z.string().regex(/^[0-9a-fA-F]{24}$/),
  }),
  body: z.object({
    marksObtained: z.number().min(0),
    reason: z.string().min(10), // Enforcement of professional justification
  }),
});

module.exports = {
  addMarks,
  overrideMarks,
};
