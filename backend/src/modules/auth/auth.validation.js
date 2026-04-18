const { z } = require('zod');

const register = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(8),
    name: z.string().min(2),
    role: z.enum(['ADMIN', 'HOD', 'FACULTY', 'STUDENT']).optional(),
  }),
});

const login = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string(),
  }),
});

const refreshTokens = z.object({
  body: z.object({
    refreshToken: z.string(),
  }),
});

module.exports = {
  register,
  login,
  refreshTokens,
};
