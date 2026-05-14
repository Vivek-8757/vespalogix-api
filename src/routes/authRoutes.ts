import { Router } from 'express';
import { body } from 'express-validator';
import { login, verifyToken } from '../controllers/authController';
import { authMiddleware }     from '../middleware/auth';
import { authRateLimiter }   from '../middleware/rateLimiter';
import { validateRequest }   from '../middleware/errorHandler';

const router = Router();

router.post('/login',
  authRateLimiter,
  [body('email').isEmail(), body('password').notEmpty()],
  validateRequest,
  login
);

router.get('/verify', authMiddleware, verifyToken);

export default router;
