import { Router } from 'express';
import * as recordController from './record.controller';
import { protect } from '../../middlewares/authMiddleware';
import { checkIdempotency } from '../../middlewares/idempotency';
import { validateRequest } from '../../middlewares/validate';
import { createRecordSchema, updateRecordSchema } from '../../validators/record.validator';

const router = Router();

router.use(protect);

router
  .route('/')
  .post(checkIdempotency, validateRequest(createRecordSchema), recordController.create)
  .get(recordController.getAll);

router
  .route('/:id')
  .patch(checkIdempotency, validateRequest(updateRecordSchema), recordController.update)
  .delete(recordController.remove);

export default router;
