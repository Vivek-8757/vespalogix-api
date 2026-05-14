import { Router } from 'express';
import { batteryAnalytics, activityAnalytics, sensorAnalytics } from '../controllers/analyticsController';
import { authMiddleware } from '../middleware/auth';

const router = Router();
router.get('/battery',  authMiddleware, batteryAnalytics);
router.get('/activity', authMiddleware, activityAnalytics);
router.get('/sensors',  authMiddleware, sensorAnalytics);
export default router;
