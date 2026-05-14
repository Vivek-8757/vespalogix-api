"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.zoneService = exports.batteryService = exports.sensorService = exports.rfidService = exports.activityService = exports.alertService = exports.robotService = void 0;
const uuid_1 = require("uuid");
const dynamoService_1 = require("./dynamoService");
const response_1 = require("../utils/response");
const logger_1 = require("../utils/logger");
const config_1 = require("../config/config");
const TABLE = config_1.config.aws.dynamoTable;
const memStore = {};
function seedDemoRobots() {
    if (Object.keys(memStore).length > 0)
        return;
    const robots = [
        { robotId: 'VESPA-R1', battery: 87, zone: 'A', status: 'online', task: 'Picking SKU-1042', isReal: false },
        { robotId: 'VESPA-R2', battery: 62, zone: 'B', status: 'online', task: 'Transporting to Zone D', isReal: false },
        { robotId: 'VESPA-R3', battery: 23, zone: 'C', status: 'charging', task: 'Charging', isReal: false },
        { robotId: 'VESPA-R4', battery: 95, zone: 'D', status: 'online', task: 'Patrolling Zone D', isReal: false },
        { robotId: 'VESPA-R5', battery: 41, zone: 'A', status: 'idle', task: 'Awaiting Task', isReal: false },
        { robotId: 'VESPA-MAIN', battery: 78, zone: 'B', status: 'online', task: 'Executing Route B7', isReal: true },
    ];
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
            lastUpdated: (0, response_1.nowISO)(),
            createdAt: (0, response_1.nowISO)(),
        };
    }
}
exports.robotService = {
    async getAll() {
        try {
            const items = await (0, dynamoService_1.scanItems)();
            const map = {};
            for (const item of items) {
                const id = item['robotId'];
                const existing = map[id];
                if (!existing || item['lastUpdated'] > existing['lastUpdated']) {
                    map[id] = item;
                }
            }
            const robots = Object.values(map);
            if (robots.length === 0) {
                seedDemoRobots();
                return Object.values(memStore);
            }
            return robots;
        }
        catch {
            seedDemoRobots();
            return Object.values(memStore);
        }
    },
    async getById(robotId) {
        try {
            const item = await (0, dynamoService_1.getLatestRobotRecord)(robotId);
            if (item)
                return item;
        }
        catch { }
        seedDemoRobots();
        return memStore[robotId] ?? null;
    },
    async upsert(robotId, data) {
        const existing = await this.getById(robotId);
        const now = (0, response_1.nowISO)();
        const robot = {
            ...existing,
            ...data,
            robotId,
            lastUpdated: now,
            createdAt: existing?.createdAt ?? now,
        };
        try {
            await (0, dynamoService_1.putItem)({ ...robot, pk: 'ROBOT', timestamp: now });
        }
        catch (err) {
            logger_1.logger.warn(`[robotService] DynamoDB write failed, using memStore: ${err}`);
        }
        memStore[robotId] = robot;
        return robot;
    },
    async applyESP32Payload(payload) {
        const prev = await this.getById(payload.robotId);
        const dist = payload.distance ?? prev?.ultrasonicDist ?? 999;
        return this.upsert(payload.robotId, {
            battery: payload.battery ?? prev?.battery,
            zone: payload.zone ?? prev?.zone,
            motorStatus: payload.motorStatus ?? prev?.motorStatus,
            direction: payload.direction ?? prev?.direction,
            speed: payload.speed ?? prev?.speed,
            forklift: payload.forklift ?? prev?.forklift,
            rfidTag: payload.rfid ?? prev?.rfidTag,
            ultrasonicDist: dist,
            leftIR: payload.leftIR ?? prev?.leftIR,
            rightIR: payload.rightIR ?? prev?.rightIR,
            obstacleDetected: dist < 20,
            signalStrength: payload.signalStrength ?? prev?.signalStrength,
            status: 'online',
            connectionType: 'WiFi',
            isReal: true,
        });
    },
    async delete(robotId) {
        try {
            const items = await (0, dynamoService_1.queryItems)('robotId = :r', { ':r': robotId });
            for (const item of items) {
                await (0, dynamoService_1.deleteItem)({ robotId, timestamp: item['timestamp'] });
            }
        }
        catch { }
        delete memStore[robotId];
    },
    applyCommand(robotId, command) {
        const updates = {};
        switch (command) {
            case 'START':
                updates.status = 'online';
                updates.motorStatus = 'MOVING';
                updates.direction = 'FORWARD';
                break;
            case 'STOP':
                updates.status = 'idle';
                updates.motorStatus = 'STOPPED';
                updates.direction = 'STOP';
                updates.speed = 0;
                break;
            case 'EMERGENCY_STOP':
                updates.status = 'idle';
                updates.motorStatus = 'STOPPED';
                updates.direction = 'STOP';
                updates.speed = 0;
                break;
            case 'FORKLIFT_UP':
                updates.forklift = 'UP';
                break;
            case 'FORKLIFT_DOWN':
                updates.forklift = 'DOWN';
                break;
            case 'RESET':
                updates.status = 'idle';
                updates.motorStatus = 'STOPPED';
                updates.direction = 'STOP';
                updates.forklift = 'IDLE';
                break;
        }
        return updates;
    },
};
exports.alertService = {
    async create(data) {
        const alert = {
            ...data,
            alertId: (0, uuid_1.v4)(),
            timestamp: (0, response_1.nowISO)(),
        };
        try {
            await (0, dynamoService_1.putItem)({ ...alert, pk: 'ALERT', robotId: alert.robotId, timestamp: alert.timestamp });
        }
        catch { }
        return alert;
    },
    async getAll(robotId) {
        try {
            const items = robotId
                ? await (0, dynamoService_1.queryItems)('robotId = :r', { ':r': robotId })
                : await (0, dynamoService_1.scanItems)('#pk = :pk', { ':pk': 'ALERT' }, { '#pk': 'pk' });
            return items;
        }
        catch {
            return [];
        }
    },
};
exports.activityService = {
    async log(data) {
        const log = { ...data, logId: (0, uuid_1.v4)(), timestamp: (0, response_1.nowISO)() };
        try {
            await (0, dynamoService_1.putItem)({ ...log, pk: 'ACTIVITY' });
        }
        catch { }
        return log;
    },
    async getByRobot(robotId, limit = 50) {
        try {
            const items = await (0, dynamoService_1.queryItems)('robotId = :r', { ':r': robotId }, undefined, limit);
            return items;
        }
        catch {
            return [];
        }
    },
};
exports.rfidService = {
    async scan(data) {
        const item = { ...data, pk: 'RFID', timestamp: data.timestamp || (0, response_1.nowISO)() };
        try {
            await (0, dynamoService_1.putItem)(item);
        }
        catch { }
        return item;
    },
    async getLogs(robotId, limit = 50) {
        try {
            const items = await (0, dynamoService_1.queryItems)('robotId = :r', { ':r': robotId }, undefined, limit);
            return items;
        }
        catch {
            return [];
        }
    },
};
exports.sensorService = {
    async update(data) {
        const item = { ...data, pk: 'SENSOR', timestamp: data.timestamp || (0, response_1.nowISO)() };
        try {
            await (0, dynamoService_1.putItem)(item);
        }
        catch { }
        return item;
    },
    async getHistory(robotId, limit = 100) {
        try {
            const items = await (0, dynamoService_1.queryItems)('robotId = :r', { ':r': robotId }, undefined, limit);
            return items;
        }
        catch {
            return [];
        }
    },
};
exports.batteryService = {
    async log(data) {
        const item = { ...data, pk: 'BATTERY', timestamp: data.timestamp || (0, response_1.nowISO)() };
        try {
            await (0, dynamoService_1.putItem)(item);
        }
        catch { }
        return item;
    },
    async getHistory(robotId, limit = 100) {
        try {
            const items = await (0, dynamoService_1.queryItems)('robotId = :r', { ':r': robotId }, undefined, limit);
            return items;
        }
        catch {
            return [];
        }
    },
};
exports.zoneService = {
    async log(data) {
        const item = { ...data, pk: 'ZONE', timestamp: data.timestamp || (0, response_1.nowISO)() };
        try {
            await (0, dynamoService_1.putItem)(item);
        }
        catch { }
        return item;
    },
};
//# sourceMappingURL=robotService.js.map