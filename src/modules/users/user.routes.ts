import { Router } from 'express';
import * as userController from './user.controller';
import { protect, restrictTo } from '../../middlewares/authMiddleware';
import { validateRequest } from '../../middlewares/validate';
import { updateUserSchema, updateUserAdminSchema } from '../../validators/user.validator';
import { ROLES } from '../../constants';

const router = Router();

// Protect all routes after this middleware
router.use(protect);

router.patch('/update-me', validateRequest(updateUserSchema), userController.updateMe);

// Admin only routes
router.use(restrictTo(ROLES.ADMIN));

router.get('/', userController.getAllUsers);
router.patch('/:id/role-status', validateRequest(updateUserAdminSchema), userController.updateUserStatusRole);

export default router;
