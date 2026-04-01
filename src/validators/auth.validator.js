import { z } from 'zod';

export const registerSchema = {
  body: z.object({
    name: z.string({ required_error: 'Name is required' }).min(2, 'Name must be at least 2 characters').max(100).trim(),
    email: z.string({ required_error: 'Email is required' }).email('Invalid email address').toLowerCase().trim(),
    password: z.string({ required_error: 'Password is required' }).min(6, 'Password must be at least 6 characters').max(128),
    role: z.enum(['viewer', 'analyst', 'admin']).optional().default('viewer'),
  }),
};

export const loginSchema = {
  body: z.object({
    email: z.string({ required_error: 'Email is required' }).email('Invalid email address').toLowerCase().trim(),
    password: z.string({ required_error: 'Password is required' }),
  }),
};
