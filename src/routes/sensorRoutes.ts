import { Router } from 'express';
import { updateSensors, getSensorHistory } from '../controllers/sensorController';
import { esp32AuthMiddleware, authMiddleware } from '../middleware/auth';
import { esp32RateLimiter } from '../middleware/rateLimiter';

const router = Router();

// POST /api/sensors/update — ESP32 sensor ingestion (API key auth)
router.post('/update', esp32RateLimiter, esp32AuthMiddleware, updateSensors);

// GET  /api/sensors/:robotId — history (JWT auth)
router.get('/:robotId', authMiddleware, getSensorHistory);

export default router;
