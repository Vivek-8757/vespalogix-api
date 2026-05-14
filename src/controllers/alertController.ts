import { Request, Response, NextFunction } from 'express';
import { alertService } from '../services/robotService';
import { successResponse, errorResponse } from '../utils/response';
import { getSocketServer } from '../sockets/socketServer';

/**
 * @swagger
 * /api/alerts:
 *   post:
 *     tags: [Alerts]
 *     summary: Create a new alert
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Alert'
 */
export async function createAlert(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { robotId, type, severity, message, detail } = req.body;
    if (!robotId || !message) { res.status(400).json(errorResponse('robotId and message required')); return; }

    const alert = await alertService.create({ robotId, type, severity, message, detail, acknowledged: false });
    getSocketServer()?.emit('alert:new', alert);
    res.status(201).json(successResponse('Alert created', alert));
  } catch (err) { next(err); }
}

/**
 * @swagger
 * /api/alerts:
 *   get:
 *     tags: [Alerts]
 *     summary: Get all alerts
 *     parameters:
 *       - in: query
 *         name: robotId
 *         schema: { type: string }
 *         description: Filter by robot ID
 */
export async function getAlerts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const robotId = req.query['robotId'] as string | undefined;
    const alerts  = await alertService.getAll(robotId);
    res.json(successResponse('Alerts fetched', alerts, { total: alerts.length }));
  } catch (err) { next(err); }
}
