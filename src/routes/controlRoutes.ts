import { Router } from 'express';
import { startRobot, stopRobot, emergencyStop, forkliftUp, forkliftDown } from '../controllers/controlController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.post('/start',          authMiddleware, startRobot);
router.post('/stop',           authMiddleware, stopRobot);
router.post('/emergency',      authMiddleware, emergencyStop);
router.post('/forklift/up',    authMiddleware, forkliftUp);
router.post('/forklift/down',  authMiddleware, forkliftDown);

export default router;
