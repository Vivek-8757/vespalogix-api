import { Request, Response, NextFunction } from 'express';
import { robotService, activityService, alertService } from '../services/robotService';
import { successResponse, errorResponse, nowISO } from '../utils/response';
import { getSocketServer } from '../sockets/socketServer';
import { logger } from '../utils/logger';
import { getMQTTClient } from '../mqtt/mqttClient';
import { config } from '../config/config';

// ── Shared command handler ───────────────────────────────────
async function handleCommand(
  robotId: string,
  command: string,
  issuedBy: string
): Promise<void> {
  const updates = robotService.applyCommand(robotId, command);
  const robot   = await robotService.upsert(robotId, updates);

  await activityService.log({
    robotId,
    type:     command.toLowerCase(),
    message:  `Command ${command} executed`,
    detail:   `Issued by ${issuedBy}`,
    severity: command === 'EMERGENCY_STOP' ? 'critical' : 'medium',
  });

  const io = getSocketServer();
  io?.emit('robot:update', robot);
  io?.emit('robot:command', { robotId, command, issuedBy, timestamp: nowISO() });

  // Forward to MQTT so ESP32 can receive it
  const mqtt = getMQTTClient();
  if (mqtt?.connected) {
    mqtt.publish(
      config.mqtt.topics.control,
      JSON.stringify({ robotId, command, timestamp: nowISO() })
    );
  }

  logger.info(`[Control] ${command} → ${robotId} by ${issuedBy}`);
}

// ── Emergency stop — also creates a critical alert ───────────
async function handleEmergencyStop(robotId: string, issuedBy: string): Promise<void> {
  await handleCommand(robotId, 'EMERGENCY_STOP', issuedBy);
  const alert = await alertService.create({
    robotId, type: 'error', severity: 'critical',
    message: 'Emergency stop triggered',
    detail:  `Issued by ${issuedBy}`,
    acknowledged: false,
  });
  getSocketServer()?.emit('alert:new', alert);
}

// ── Controller functions (one per route) ────────────────────

/**
 * @swagger
 * /api/control/start:
 *   post:
 *     tags: [Control]
 *     summary: Start a robot
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [robotId]
 *             properties:
 *               robotId: { type: string }
 */
export async function startRobot(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { robotId } = req.body;
    if (!robotId) { res.status(400).json(errorResponse('robotId required')); return; }
    await handleCommand(robotId, 'START', req.user?.email ?? 'api');
    res.json(successResponse(`Robot ${robotId} started`));
  } catch (err) { next(err); }
}

/**
 * @swagger
 * /api/control/stop:
 *   post:
 *     tags: [Control]
 *     summary: Stop a robot
 */
export async function stopRobot(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { robotId } = req.body;
    if (!robotId) { res.status(400).json(errorResponse('robotId required')); return; }
    await handleCommand(robotId, 'STOP', req.user?.email ?? 'api');
    res.json(successResponse(`Robot ${robotId} stopped`));
  } catch (err) { next(err); }
}

/**
 * @swagger
 * /api/control/emergency:
 *   post:
 *     tags: [Control]
 *     summary: Emergency stop — halts robot immediately
 */
export async function emergencyStop(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { robotId } = req.body;
    if (!robotId) { res.status(400).json(errorResponse('robotId required')); return; }
    await handleEmergencyStop(robotId, req.user?.email ?? 'api');
    res.json(successResponse(`Emergency stop executed on ${robotId}`));
  } catch (err) { next(err); }
}

/**
 * @swagger
 * /api/control/forklift/up:
 *   post:
 *     tags: [Control]
 *     summary: Raise forklift
 */
export async function forkliftUp(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { robotId } = req.body;
    if (!robotId) { res.status(400).json(errorResponse('robotId required')); return; }
    await handleCommand(robotId, 'FORKLIFT_UP', req.user?.email ?? 'api');
    res.json(successResponse(`Forklift raised on ${robotId}`));
  } catch (err) { next(err); }
}

/**
 * @swagger
 * /api/control/forklift/down:
 *   post:
 *     tags: [Control]
 *     summary: Lower forklift
 */
export async function forkliftDown(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { robotId } = req.body;
    if (!robotId) { res.status(400).json(errorResponse('robotId required')); return; }
    await handleCommand(robotId, 'FORKLIFT_DOWN', req.user?.email ?? 'api');
    res.json(successResponse(`Forklift lowered on ${robotId}`));
  } catch (err) { next(err); }
}
