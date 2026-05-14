import { Request, Response, NextFunction } from 'express';
import { robotService, activityService, batteryService } from '../services/robotService';
import { successResponse, errorResponse, nowISO } from '../utils/response';
import { logger } from '../utils/logger';
import { getSocketServer } from '../sockets/socketServer';

/**
 * @swagger
 * /api/robots:
 *   get:
 *     tags: [Robots]
 *     summary: Get all robots
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: List of all robots
 *         content:
 *           application/json:
 *             schema:
 *               allOf: [{ $ref: '#/components/schemas/ApiResponse' }]
 */
export async function getAllRobots(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const robots = await robotService.getAll();
    res.json(successResponse('Robots fetched', robots, { total: robots.length }));
  } catch (err) { next(err); }
}

/**
 * @swagger
 * /api/robots/{robotId}:
 *   get:
 *     tags: [Robots]
 *     summary: Get robot by ID
 *     parameters:
 *       - in: path
 *         name: robotId
 *         required: true
 *         schema: { type: string }
 */
export async function getRobotById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const robot = await robotService.getById(req.params['robotId']!);
    if (!robot) { res.status(404).json(errorResponse('Robot not found')); return; }
    res.json(successResponse('Robot fetched', robot));
  } catch (err) { next(err); }
}

/**
 * @swagger
 * /api/robots/create:
 *   post:
 *     tags: [Robots]
 *     summary: Create a new robot
 *     security: [{ bearerAuth: [] }]
 */
export async function createRobot(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { robotId, ...rest } = req.body;
    if (!robotId) { res.status(400).json(errorResponse('robotId is required')); return; }

    const existing = await robotService.getById(robotId);
    if (existing) { res.status(409).json(errorResponse(`Robot ${robotId} already exists`)); return; }

    const robot = await robotService.upsert(robotId, { ...rest, robotId });
    logger.info(`[Robot] Created: ${robotId}`);
    res.status(201).json(successResponse('Robot created successfully', robot));
  } catch (err) { next(err); }
}

/**
 * @swagger
 * /api/robots/update:
 *   post:
 *     tags: [Robots]
 *     summary: Update robot data (generic)
 *     security: [{ bearerAuth: [] }]
 */
export async function updateRobot(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { robotId, ...data } = req.body;
    if (!robotId) { res.status(400).json(errorResponse('robotId is required')); return; }

    const robot = await robotService.upsert(robotId, data);

    // Emit via Socket.IO
    const io = getSocketServer();
    io?.emit('robot:update', robot);

    res.json(successResponse('Robot updated successfully', robot));
  } catch (err) { next(err); }
}

/**
 * @swagger
 * /api/robots/{robotId}:
 *   delete:
 *     tags: [Robots]
 *     summary: Delete a robot
 *     security: [{ bearerAuth: [] }]
 */
export async function deleteRobot(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await robotService.delete(req.params['robotId']!);
    res.json(successResponse(`Robot ${req.params['robotId']} deleted`));
  } catch (err) { next(err); }
}
