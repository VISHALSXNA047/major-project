const { z } = require('zod');

const markAttendance = z.object({
  body: z.array(z.object({
    student: z.string().regex(/^[0-9a-fA-F]{24}$/),
    subject: z.string(),
    date: z.string().datetime().or(z.string().transform((val) => new Date(val).toISOString())),
    status: z.enum(['PRESENT', 'ABSENT', 'LATE']),
  })).min(1),
});

const getReport = z.object({
  params: z.object({
    studentId: z.string().regex(/^[0-9a-fA-F]{24}$/).optional(),
  }),
});

module.exports = {
  markAttendance,
  getReport,
};
