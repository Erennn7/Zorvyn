import { z } from 'zod';
import { Router } from 'express';
import { getCategories, createCategory } from '../controllers/category.controller.js';
import authenticate from '../middlewares/auth.middleware.js';
import authorize from '../middlewares/role.middleware.js';
import validate from '../middlewares/validate.middleware.js';

const createCategorySchema = {
  body: z.object({
    name: z.string({ required_error: 'Category name is required' }).min(1, 'Category name cannot be empty').max(50).trim(),
  }),
};

const router = Router();

router.use(authenticate);

router.get('/', authorize('viewer', 'analyst', 'admin'), getCategories);
router.post('/', authorize('admin'), validate(createCategorySchema), createCategory);

export default router;
