import { Request, Response, NextFunction } from 'express';
import { robotService, batteryService } from '../services/robotService';
import { successResponse } from '../utils/response';
import { nowISO } from '../utils/response';

/**
 * @swagger
 * /api/analytics/battery:
 *   get:
 *     tags: [Analytics]
 *     summary: Battery analytics for all robots
 */
export async function batteryAnalytics(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const robots = await robotService.getAll();
    const avgBattery = robots.reduce((s, r) => s + r.battery, 0) / (robots.length || 1);

    // Synthetic time-series for each robot (last 24 data points)
    const timePoints = Array.from({ length: 24 }, (_, i) => {
      const d = new Date();
      d.setHours(d.getHours() - (23 - i));
      return {
        time: d.toISOString(),
        label: `${String(d.getHours()).padStart(2, '0')}:00`,
        ...Object.fromEntries(
          robots.map(r => [r.robotId, Math.max(5, r.battery - Math.floor(Math.random() * (23 - i) * 0.5))])
        ),
      };
    });

    const summary = robots.map(r => ({
      robotId: r.robotId,
      current: r.battery,
      status:  r.battery < 15 ? 'critical' : r.battery < 30 ? 'low' : 'normal',
      charging: r.status === 'charging',
    }));

    res.json(successResponse('Battery analytics fetched', {
      average:    Math.round(avgBattery),
      summary,
      timeSeries: timePoints,
      timestamp:  nowISO(),
    }));
  } catch (err) { next(err); }
}

/**
 * @swagger
 * /api/analytics/activity:
 *   get:
 *     tags: [Analytics]
 *     summary: Robot activity analytics
 */
export async function activityAnalytics(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const robots = await robotService.getAll();

    const byStatus = {
      online:   robots.filter(r => r.status === 'online').length,
      idle:     robots.filter(r => r.status === 'idle').length,
      charging: robots.filter(r => r.status === 'charging').length,
      offline:  robots.filter(r => r.status === 'offline').length,
      error:    robots.filter(r => r.status === 'error').length,
    };

    const byZone = ['A', 'B', 'C', 'D'].map(zone => ({
      zone,
      robots: robots.filter(r => r.zone === zone).length,
    }));

    // Hourly activity time-series (last 12 hours)
    const hourly = Array.from({ length: 12 }, (_, i) => ({
      hour:      `${String(23 - (11 - i)).padStart(2, '0')}:00`,
      rfid:      Math.floor(Math.random() * 30 + 5),
      movement:  Math.floor(Math.random() * 60 + 20),
      forklift:  Math.floor(Math.random() * 20 + 2),
      obstacles: Math.floor(Math.random() * 8),
    }));

    res.json(successResponse('Activity analytics fetched', {
      total: robots.length, byStatus, byZone, hourly, timestamp: nowISO(),
    }));
  } catch (err) { next(err); }
}

/**
 * @swagger
 * /api/analytics/sensors:
 *   get:
 *     tags: [Analytics]
 *     summary: Sensor analytics overview
 */
export async function sensorAnalytics(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const robots = await robotService.getAll();
    const obstacles = robots.filter(r => r.obstacleDetected).length;

    const rfidData = Array.from({ length: 24 }, (_, i) => ({
      hour:   `${String(i).padStart(2, '0')}:00`,
      scans:  Math.floor(Math.random() * 40 + 2),
      unique: Math.floor(Math.random() * 20 + 1),
    }));

    res.json(successResponse('Sensor analytics fetched', {
      totalRobots:   robots.length,
      obstacleCount: obstacles,
      rfidScans:     rfidData,
      timestamp:     nowISO(),
    }));
  } catch (err) { next(err); }
}
