import { z } from 'zod';
import { Router } from 'express';
import { getSummary } from '../controllers/dashboard.controller.js';
import authenticate from '../middlewares/auth.middleware.js';
import authorize from '../middlewares/role.middleware.js';
import validate from '../middlewares/validate.middleware.js';

const summarySchema = {
  query: z.object({
    startDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional(),
    endDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional(),
  }),
};

const router = Router();

router.use(authenticate);

router.get('/summary', authorize('viewer', 'analyst', 'admin'), validate(summarySchema), getSummary);

export default router;
