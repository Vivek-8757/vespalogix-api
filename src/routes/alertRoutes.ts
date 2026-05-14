import { Router } from 'express';
import { createAlert, getAlerts } from '../controllers/alertController';
import { authMiddleware } from '../middleware/auth';

const router = Router();
router.post('/', authMiddleware, createAlert);
router.get('/',  authMiddleware, getAlerts);
export default router;
