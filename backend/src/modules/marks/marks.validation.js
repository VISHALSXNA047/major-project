const { z } = require('zod');

const marksSchema = z.object({
  studentId: z.string().regex(/^[0-9a-fA-F]{24}$/),
  subjectId: z.string().regex(/^[0-9a-fA-F]{24}$/),
  examType: z.enum(['INTERNAL', 'EXTERNAL', 'LAB', 'PRACTICAL']),
  marks: z.number().min(0),
  maxMarks: z.number().min(1).default(100),
});

const addMarks = z.object({
  body: z.union([marksSchema, z.array(marksSchema)]),
});

const overrideMarks = z.object({
  params: z.object({
    marksId: z.string().regex(/^[0-9a-fA-F]{24}$/),
  }),
  body: z.object({
    marksObtained: z.number().min(0),
    reason: z.string().min(10),
  }),
});

module.exports = {
  addMarks,
  overrideMarks,
};
