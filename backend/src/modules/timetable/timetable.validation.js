const { z } = require('zod');

const createSchedule = z.object({
  body: z.object({
    subjectId: z.string().regex(/^[0-9a-fA-F]{24}$/),
    facultyId: z.string().regex(/^[0-9a-fA-F]{24}$/),
    departmentId: z.string().regex(/^[0-9a-fA-F]{24}$/),
    batch: z.string().min(2),
    room: z.string().min(2),
    day: z.enum(['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY']),
    timeSlot: z.string().min(5), // e.g., "09:00-10:00"
  }),
});

module.exports = {
  createSchedule,
};
