const { z } = require('zod');

const createSchedule = z.object({
  body: z.object({
    faculty: z.string().regex(/^[0-9a-fA-F]{24}$/),
    subject: z.string(),
    room: z.string(),
    batch: z.string(),
    dayOfWeek: z.enum(['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY']),
    startTime: z.number().min(0).max(1440),
    endTime: z.number().min(1).max(1440),
  }).refine((data) => data.startTime < data.endTime, {
    message: "End time must be after start time",
    path: ["endTime"],
  }),
});

module.exports = {
  createSchedule,
};
