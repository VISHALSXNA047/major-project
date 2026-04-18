const { z } = require('zod');

const createAssignment = z.object({
  body: z.object({
    title: z.string().min(3),
    description: z.string().optional(),
    subject: z.string(),
    deadline: z.string().datetime(),
    attachments: z.array(z.object({
      filename: z.string(),
      url: z.string().url(),
    })).optional(),
  }),
});

const submitAssignment = z.object({
  params: z.object({
    assignmentId: z.string().regex(/^[0-9a-fA-F]{24}$/),
  }),
  body: z.object({
    content: z.string().optional(),
    attachments: z.array(z.object({
      filename: z.string(),
      url: z.string().url(),
    })).optional(),
  }),
});

module.exports = {
  createAssignment,
  submitAssignment,
};
