import { Router } from 'express';
import { saveRFIDScan, getRFIDLogs } from '../controllers/rfidController';
import { esp32AuthMiddleware, authMiddleware } from '../middleware/auth';

const router = Router();
router.post('/scan',         esp32AuthMiddleware, saveRFIDScan);
router.get('/logs/:robotId', authMiddleware,      getRFIDLogs);
export default router;
