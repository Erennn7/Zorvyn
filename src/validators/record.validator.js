import { z } from 'zod';

const dateString = z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/));

export const createRecordSchema = {
  body: z.object({
    amount: z.number({ required_error: 'Amount is required' }).positive('Amount must be positive'),
    type: z.enum(['income', 'expense'], { required_error: 'Type is required' }),
    categoryId: z.string({ required_error: 'Category ID is required' }).uuid('Invalid category ID'),
    date: z.string({ required_error: 'Date is required' }).datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD or ISO 8601')),
    notes: z.string().max(500).optional(),
  }),
};

export const updateRecordSchema = {
  params: z.object({ id: z.string().uuid('Invalid record ID') }),
  body: z.object({
    amount: z.number().positive().optional(),
    type: z.enum(['income', 'expense']).optional(),
    categoryId: z.string().uuid().optional(),
    date: dateString.optional(),
    notes: z.string().max(500).optional().nullable(),
  }).refine((d) => Object.keys(d).length > 0, { message: 'At least one field must be provided for update' }),
};

export const deleteRecordSchema = {
  params: z.object({ id: z.string().uuid('Invalid record ID') }),
};

export const getRecordsSchema = {
  query: z.object({
    type: z.enum(['income', 'expense']).optional(),
    categoryId: z.string().uuid().optional(),
    startDate: dateString.optional(),
    endDate: dateString.optional(),
    search: z.string().max(100).optional(),
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().max(100).optional().default(10),
  }),
};
