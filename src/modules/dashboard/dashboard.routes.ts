import { Router } from 'express';
import * as dashboardController from './dashboard.controller';
import { protect } from '../../middlewares/authMiddleware';

const router = Router();

router.use(protect);
router.get('/', dashboardController.getStats);

export default router;
