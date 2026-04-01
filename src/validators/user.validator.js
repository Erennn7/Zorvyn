import { z } from 'zod';

export const updateUserSchema = {
  params: z.object({ id: z.string().uuid('Invalid user ID') }),
  body: z.object({
    name: z.string().min(2).max(100).trim().optional(),
    role: z.enum(['viewer', 'analyst', 'admin']).optional(),
    status: z.enum(['active', 'inactive']).optional(),
  }).refine((d) => Object.keys(d).length > 0, { message: 'At least one field must be provided for update' }),
};

export const getUsersSchema = {
  query: z.object({
    role: z.enum(['viewer', 'analyst', 'admin']).optional(),
    status: z.enum(['active', 'inactive']).optional(),
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().max(100).optional().default(10),
  }),
};
