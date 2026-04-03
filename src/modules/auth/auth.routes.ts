import { Router } from 'express';
import * as authController from './auth.controller';
import { protect } from '../../middlewares/authMiddleware';
import { authLimiter } from '../../middlewares/rateLimiter';
import { validateRequest } from '../../middlewares/validate';
import { registerSchema, loginSchema } from '../../validators/auth.validator';

const router = Router();

router.post('/register', authLimiter, validateRequest(registerSchema), authController.register);
router.post('/login', authLimiter, validateRequest(loginSchema), authController.login);
router.post('/logout', authController.logout);

router.get('/me', protect, authController.getMe);

export default router;
