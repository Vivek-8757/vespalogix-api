import { Request, Response, NextFunction } from 'express';
import { rfidService } from '../services/robotService';
import { successResponse } from '../utils/response';
import { getSocketServer } from '../sockets/socketServer';
import { logger } from '../utils/logger';

/**
 * @swagger
 * /api/rfid/scan:
 *   post:
 *     tags: [RFID]
 *     summary: Record an RFID scan event
 */
export async function saveRFIDScan(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const scan = await rfidService.scan(req.body);
    getSocketServer()?.emit('rfid:scan', scan);
    logger.info(`[RFID] ${req.body.robotId} scanned tag ${req.body.rfidTag} in Zone ${req.body.zone}`);
    res.json(successResponse('RFID scan saved', scan));
  } catch (err) { next(err); }
}

/**
 * @swagger
 * /api/rfid/logs/{robotId}:
 *   get:
 *     tags: [RFID]
 *     summary: Get RFID scan history for a robot
 */
export async function getRFIDLogs(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const limit = parseInt(req.query['limit'] as string || '50', 10);
    const logs = await rfidService.getLogs(req.params['robotId']!, limit);
    res.json(successResponse('RFID logs fetched', logs, { total: logs.length }));
  } catch (err) { next(err); }
}
