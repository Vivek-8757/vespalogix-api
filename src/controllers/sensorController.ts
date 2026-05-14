import { Request, Response, NextFunction } from 'express';
import { robotService, sensorService, batteryService, activityService, rfidService, alertService, zoneService } from '../services/robotService';
import { successResponse, nowISO } from '../utils/response';
import { logger } from '../utils/logger';
import { getSocketServer } from '../sockets/socketServer';
import { ESP32Payload } from '../models/types';

/**
 * @swagger
 * /api/sensors/update:
 *   post:
 *     tags: [Sensors]
 *     summary: Ingest ESP32 sensor payload
 *     security: [{ apiKeyAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ESP32Payload'
 *     responses:
 *       200: { description: Sensor data ingested }
 */
export async function updateSensors(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const payload = req.body as ESP32Payload;
    const robot = await robotService.applyESP32Payload(payload);

    // Log sensor values to DynamoDB
    const ts = payload.timestamp || nowISO();
    const sensorLogs = [
      { robotId: payload.robotId, timestamp: ts, sensorType: 'Proximity',       sensorName: 'Ultrasonic (HC-SR04)', reading: `${payload.distance ?? 0}`, unit: 'cm',  status: 'active' as const, health: 'HEALTHY' as const, activity: 80 },
      { robotId: payload.robotId, timestamp: ts, sensorType: 'Line Following',   sensorName: 'IR Sensor Left',       reading: `${payload.leftIR ?? 0}`,   unit: '',    status: 'active' as const, health: 'HEALTHY' as const, activity: 70 },
      { robotId: payload.robotId, timestamp: ts, sensorType: 'Line Following',   sensorName: 'IR Sensor Right',      reading: `${payload.rightIR ?? 0}`,  unit: '',    status: 'active' as const, health: 'HEALTHY' as const, activity: 70 },
      { robotId: payload.robotId, timestamp: ts, sensorType: 'Identification',   sensorName: 'RFID (MFRC522)',       reading: `${payload.rfid ?? ''}`,     unit: '',    status: 'active' as const, health: 'HEALTHY' as const, activity: 60 },
    ];
    await Promise.all(sensorLogs.map(s => sensorService.update(s)));

    // Log battery
    if (payload.battery !== undefined) {
      await batteryService.log({
        robotId: payload.robotId,
        timestamp: ts,
        level: payload.battery,
        status: payload.battery < 15 ? 'critical' : payload.battery < 30 ? 'low' : 'normal',
      });
    }

    // Log RFID scan if new tag
    if (payload.rfid) {
      await rfidService.scan({ robotId: payload.robotId, rfidTag: payload.rfid, timestamp: ts, zone: payload.zone ?? 'A' });
    }

    // Auto-generate obstacle alert
    const dist = payload.distance ?? 999;
    if (dist < 20) {
      const alert = await alertService.create({
        robotId: payload.robotId, type: 'warning', severity: 'warning',
        message: `Obstacle detected ${dist}cm away`,
        detail: `Robot ${payload.robotId} stopped — obstacle at ${dist}cm`,
        acknowledged: false,
      });
      getSocketServer()?.emit('alert:new', alert);
    }

    // Broadcast robot state
    const io = getSocketServer();
    io?.emit('robot:update', robot);
    io?.emit('sensor:update', { timestamp: ts, ...payload });
    if (payload.battery !== undefined) io?.emit('battery:update', { robotId: payload.robotId, battery: payload.battery, timestamp: ts });

    logger.info(`[Sensor] ${payload.robotId} — bat:${payload.battery}% dist:${payload.distance}cm`);
    res.json(successResponse('Sensor data ingested', robot));
  } catch (err) { next(err); }
}

/**
 * @swagger
 * /api/sensors/{robotId}:
 *   get:
 *     tags: [Sensors]
 *     summary: Get sensor history for a robot
 */
export async function getSensorHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const limit = parseInt(req.query['limit'] as string || '100', 10);
    const items = await sensorService.getHistory(req.params['robotId']!, limit);
    res.json(successResponse('Sensor history fetched', items, { total: items.length }));
  } catch (err) { next(err); }
}
