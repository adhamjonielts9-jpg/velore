import { Router } from 'express';
import { authController } from './auth.controller';
import { authMiddleware } from '../../common/middlewares/auth.middleware';
import rateLimit from 'express-rate-limit';
import { env } from '../../config/env.config';

const router = Router();

// Login rate limiter — brute force himoya
const loginLimiter = rateLimit({
  windowMs: env.rateLimit.loginWindowMinutes * 60 * 1000,
  max: env.rateLimit.loginMaxAttempts,
  message: {
    success: false,
    error: {
      code: 'TOO_MANY_REQUESTS',
      message: `${env.rateLimit.loginWindowMinutes} daqiqa ichida juda ko'p urinish`,
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/login', loginLimiter, authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authMiddleware, authController.logout);
router.get('/me', authMiddleware, authController.getMe);

export default router;
