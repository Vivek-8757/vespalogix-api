import { v4 as uuidv4 } from 'uuid';
import { Robot, ESP32Payload, Alert, ActivityLog, RFIDScan, BatteryLog, ZoneLog, SensorLog } from '../models/types';
import { putItem, getLatestRobotRecord, scanItems, queryItems, deleteItem } from './dynamoService';
import { nowISO } from '../utils/response';
import { logger } from '../utils/logger';
import { config } from '../config/config';

const TABLE = config.aws.dynamoTable;

// ── In-memory store (fallback when DynamoDB is unavailable) ──
const memStore: Record<string, Robot> = {};

// ── Seed demo robots if memory store is empty ────────────────
function seedDemoRobots(): void {
  if (Object.keys(memStore).length > 0) return;
  const robots = [
    { robotId: 'VESPA-R1', battery: 87, zone: 'A', status: 'online',   task: 'Picking SKU-1042',         isReal: false },
    { robotId: 'VESPA-R2', battery: 62, zone: 'B', status: 'online',   task: 'Transporting to Zone D',   isReal: false },
    { robotId: 'VESPA-R3', battery: 23, zone: 'C', status: 'charging', task: 'Charging',                 isReal: false },
    { robotId: 'VESPA-R4', battery: 95, zone: 'D', status: 'online',   task: 'Patrolling Zone D',        isReal: false },
    { robotId: 'VESPA-R5', battery: 41, zone: 'A', status: 'idle',     task: 'Awaiting Task',            isReal: false },
    { robotId: 'VESPA-MAIN', battery: 78, zone: 'B', status: 'online', task: 'Executing Route B7',       isReal: true  },
  ] as const;

  for (const r of robots) {
    memStore[r.robotId] = {
      ...r,
      speed: r.status === 'online' ? 15 : 0,
      direction: r.status === 'online' ? 'FORWARD' : 'STOP',
      forklift: 'IDLE',
      rfidTag: Math.random().toString(16).slice(2, 10).toUpperCase(),
      ultrasonicDist: 80,
      leftIR: 1, rightIR: 1,
      motorStatus: r.status === 'online' ? 'MOVING' : 'STOPPED',
      obstacleDetected: false,
      signalStrength: -52,
      connectionType: r.isReal ? 'WiFi' : 'Simulated',
      positionX: Math.random() * 90 + 5,
      positionY: Math.random() * 90 + 5,
      lastUpdated: nowISO(),
      createdAt: nowISO(),
    } as Robot;
  }
}

// ── Robot Service ────────────────────────────────────────────
export const robotService = {

  async getAll(): Promise<Robot[]> {
    try {
      const items = await scanItems();
      // Group by robotId, pick latest per robot
      const map: Record<string, Record<string, unknown>> = {};
      for (const item of items) {
        const id = item['robotId'] as string;
        const existing = map[id];
        if (!existing || (item['lastUpdated'] as string) > (existing['lastUpdated'] as string)) {
          map[id] = item;
        }
      }
      const robots = Object.values(map) as unknown as Robot[];
      if (robots.length === 0) {
        seedDemoRobots();
        return Object.values(memStore);
      }
      return robots;
    } catch {
      seedDemoRobots();
      return Object.values(memStore);
    }
  },

  async getById(robotId: string): Promise<Robot | null> {
    try {
      const item = await getLatestRobotRecord(robotId);
      if (item) return item as unknown as Robot;
    } catch { /* fall through to mem store */ }
    seedDemoRobots();
    return memStore[robotId] ?? null;
  },

  async upsert(robotId: string, data: Partial<Robot>): Promise<Robot> {
    const existing = await this.getById(robotId);
    const now = nowISO();
    const robot: Robot = {
      ...existing,
      ...data,
      robotId,
      lastUpdated: now,
      createdAt: existing?.createdAt ?? now,
    } as Robot;

    try {
      await putItem({ ...robot, pk: 'ROBOT', timestamp: now });
    } catch (err) {
      logger.warn(`[robotService] DynamoDB write failed, using memStore: ${err}`);
    }
    memStore[robotId] = robot;
    return robot;
  },

  async applyESP32Payload(payload: ESP32Payload): Promise<Robot> {
    const prev = await this.getById(payload.robotId);
    const dist = payload.distance ?? prev?.ultrasonicDist ?? 999;
    return this.upsert(payload.robotId, {
      battery:          payload.battery         ?? prev?.battery,
      zone:             payload.zone            ?? prev?.zone,
      motorStatus:      payload.motorStatus     ?? prev?.motorStatus,
      direction:        payload.direction       ?? prev?.direction,
      speed:            payload.speed           ?? prev?.speed,
      forklift:         payload.forklift        ?? prev?.forklift,
      rfidTag:          payload.rfid            ?? prev?.rfidTag,
      ultrasonicDist:   dist,
      leftIR:           payload.leftIR          ?? prev?.leftIR,
      rightIR:          payload.rightIR         ?? prev?.rightIR,
      obstacleDetected: dist < 20,
      signalStrength:   payload.signalStrength  ?? prev?.signalStrength,
      status:           'online',
      connectionType:   'WiFi',
      isReal:           true,
    });
  },

  async delete(robotId: string): Promise<void> {
    try {
      // Delete all records for this robot
      const items = await queryItems('robotId = :r', { ':r': robotId });
      for (const item of items) {
        await deleteItem({ robotId, timestamp: item['timestamp'] });
      }
    } catch { /* ignore */ }
    delete memStore[robotId];
  },

  applyCommand(robotId: string, command: string): Partial<Robot> {
    const updates: Partial<Robot> = {};
    switch (command) {
      case 'START':         updates.status = 'online';  updates.motorStatus = 'MOVING';   updates.direction = 'FORWARD'; break;
      case 'STOP':          updates.status = 'idle';    updates.motorStatus = 'STOPPED';  updates.direction = 'STOP';    updates.speed = 0; break;
      case 'EMERGENCY_STOP':updates.status = 'idle';    updates.motorStatus = 'STOPPED';  updates.direction = 'STOP';    updates.speed = 0; break;
      case 'FORKLIFT_UP':   updates.forklift = 'UP';   break;
      case 'FORKLIFT_DOWN': updates.forklift = 'DOWN'; break;
      case 'RESET':         updates.status = 'idle';    updates.motorStatus = 'STOPPED';  updates.direction = 'STOP';    updates.forklift = 'IDLE'; break;
    }
    return updates;
  },
};

// ── Alert Service ────────────────────────────────────────────
export const alertService = {

  async create(data: Omit<Alert, 'alertId' | 'timestamp'>): Promise<Alert> {
    const alert: Alert = {
      ...data,
      alertId:   uuidv4(),
      timestamp: nowISO(),
    };
    try {
      await putItem({ ...alert, pk: 'ALERT', robotId: alert.robotId, timestamp: alert.timestamp });
    } catch { /* mem only */ }
    return alert;
  },

  async getAll(robotId?: string): Promise<Alert[]> {
    try {
      const items = robotId
        ? await queryItems('robotId = :r', { ':r': robotId })
        : await scanItems('#pk = :pk', { ':pk': 'ALERT' }, { '#pk': 'pk' });
      return items as unknown as Alert[];
    } catch {
      return [];
    }
  },
};

// ── Activity Log Service ─────────────────────────────────────
export const activityService = {
  async log(data: Omit<ActivityLog, 'logId' | 'timestamp'>): Promise<ActivityLog> {
    const log: ActivityLog = { ...data, logId: uuidv4(), timestamp: nowISO() };
    try {
      await putItem({ ...log, pk: 'ACTIVITY' });
    } catch { /* ignore */ }
    return log;
  },

  async getByRobot(robotId: string, limit = 50): Promise<ActivityLog[]> {
    try {
      const items = await queryItems('robotId = :r', { ':r': robotId }, undefined, limit);
      return items as unknown as ActivityLog[];
    } catch { return []; }
  },
};

// ── RFID Service ─────────────────────────────────────────────
export const rfidService = {
  async scan(data: RFIDScan): Promise<RFIDScan> {
    const item = { ...data, pk: 'RFID', timestamp: data.timestamp || nowISO() };
    try { await putItem(item); } catch { /* ignore */ }
    return item as RFIDScan;
  },

  async getLogs(robotId: string, limit = 50): Promise<RFIDScan[]> {
    try {
      const items = await queryItems('robotId = :r', { ':r': robotId }, undefined, limit);
      return items as unknown as RFIDScan[];
    } catch { return []; }
  },
};

// ── Sensor Service ───────────────────────────────────────────
export const sensorService = {
  async update(data: SensorLog): Promise<SensorLog> {
    const item = { ...data, pk: 'SENSOR', timestamp: data.timestamp || nowISO() };
    try { await putItem(item); } catch { /* ignore */ }
    return item as SensorLog;
  },

  async getHistory(robotId: string, limit = 100): Promise<SensorLog[]> {
    try {
      const items = await queryItems('robotId = :r', { ':r': robotId }, undefined, limit);
      return items as unknown as SensorLog[];
    } catch { return []; }
  },
};

// ── Battery Service ──────────────────────────────────────────
export const batteryService = {
  async log(data: BatteryLog): Promise<BatteryLog> {
    const item = { ...data, pk: 'BATTERY', timestamp: data.timestamp || nowISO() };
    try { await putItem(item); } catch { /* ignore */ }
    return item as BatteryLog;
  },

  async getHistory(robotId: string, limit = 100): Promise<BatteryLog[]> {
    try {
      const items = await queryItems('robotId = :r', { ':r': robotId }, undefined, limit);
      return items as unknown as BatteryLog[];
    } catch { return []; }
  },
};

// ── Zone Service ─────────────────────────────────────────────
export const zoneService = {
  async log(data: ZoneLog): Promise<ZoneLog> {
    const item = { ...data, pk: 'ZONE', timestamp: data.timestamp || nowISO() };
    try { await putItem(item); } catch { /* ignore */ }
    return item as ZoneLog;
  },
};
