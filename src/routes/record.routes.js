import { Router } from 'express';
import { createRecord, getRecords, updateRecord, deleteRecord } from '../controllers/record.controller.js';
import authenticate from '../middlewares/auth.middleware.js';
import authorize from '../middlewares/role.middleware.js';
import validate from '../middlewares/validate.middleware.js';
import { createRecordSchema, updateRecordSchema, deleteRecordSchema, getRecordsSchema } from '../validators/record.validator.js';

const router = Router();

router.use(authenticate);

router.get('/', authorize('viewer', 'analyst', 'admin'), validate(getRecordsSchema), getRecords);
router.post('/', authorize('admin'), validate(createRecordSchema), createRecord);
router.patch('/:id', authorize('admin'), validate(updateRecordSchema), updateRecord);
router.delete('/:id', authorize('admin'), validate(deleteRecordSchema), deleteRecord);

export default router;
