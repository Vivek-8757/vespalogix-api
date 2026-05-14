import { Router } from 'express';
import { getAllRobots, getRobotById, createRobot, updateRobot, deleteRobot } from '../controllers/robotController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// GET  /api/robots              — all robots
router.get('/',          authMiddleware, getAllRobots);

// GET  /api/robots/:robotId     — single robot
router.get('/:robotId',  authMiddleware, getRobotById);

// POST /api/robots/update       — generic update
router.post('/update',   authMiddleware, updateRobot);

// POST /api/robots/create       — create new robot
router.post('/create',   authMiddleware, createRobot);

// DELETE /api/robots/:robotId   — remove robot
router.delete('/:robotId', authMiddleware, deleteRobot);

export default router;
