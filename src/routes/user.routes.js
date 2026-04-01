import { Router } from 'express';
import { getUsers, updateUser } from '../controllers/user.controller.js';
import authenticate from '../middlewares/auth.middleware.js';
import authorize from '../middlewares/role.middleware.js';
import validate from '../middlewares/validate.middleware.js';
import { updateUserSchema, getUsersSchema } from '../validators/user.validator.js';

const router = Router();

router.use(authenticate, authorize('admin'));

router.get('/', validate(getUsersSchema), getUsers);
router.patch('/:id', validate(updateUserSchema), updateUser);

export default router;
