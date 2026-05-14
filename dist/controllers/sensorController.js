"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateSensors = updateSensors;
exports.getSensorHistory = getSensorHistory;
const robotService_1 = require("../services/robotService");
const response_1 = require("../utils/response");
const logger_1 = require("../utils/logger");
const socketServer_1 = require("../sockets/socketServer");
async function updateSensors(req, res, next) {
    try {
        const payload = req.body;
        const robot = await robotService_1.robotService.applyESP32Payload(payload);
        const ts = payload.timestamp || (0, response_1.nowISO)();
        const sensorLogs = [
            { robotId: payload.robotId, timestamp: ts, sensorType: 'Proximity', sensorName: 'Ultrasonic (HC-SR04)', reading: `${payload.distance ?? 0}`, unit: 'cm', status: 'active', health: 'HEALTHY', activity: 80 },
            { robotId: payload.robotId, timestamp: ts, sensorType: 'Line Following', sensorName: 'IR Sensor Left', reading: `${payload.leftIR ?? 0}`, unit: '', status: 'active', health: 'HEALTHY', activity: 70 },
            { robotId: payload.robotId, timestamp: ts, sensorType: 'Line Following', sensorName: 'IR Sensor Right', reading: `${payload.rightIR ?? 0}`, unit: '', status: 'active', health: 'HEALTHY', activity: 70 },
            { robotId: payload.robotId, timestamp: ts, sensorType: 'Identification', sensorName: 'RFID (MFRC522)', reading: `${payload.rfid ?? ''}`, unit: '', status: 'active', health: 'HEALTHY', activity: 60 },
        ];
        await Promise.all(sensorLogs.map(s => robotService_1.sensorService.update(s)));
        if (payload.battery !== undefined) {
            await robotService_1.batteryService.log({
                robotId: payload.robotId,
                timestamp: ts,
                level: payload.battery,
                status: payload.battery < 15 ? 'critical' : payload.battery < 30 ? 'low' : 'normal',
            });
        }
        if (payload.rfid) {
            await robotService_1.rfidService.scan({ robotId: payload.robotId, rfidTag: payload.rfid, timestamp: ts, zone: payload.zone ?? 'A' });
        }
        const dist = payload.distance ?? 999;
        if (dist < 20) {
            const alert = await robotService_1.alertService.create({
                robotId: payload.robotId, type: 'warning', severity: 'warning',
                message: `Obstacle detected ${dist}cm away`,
                detail: `Robot ${payload.robotId} stopped — obstacle at ${dist}cm`,
                acknowledged: false,
            });
            (0, socketServer_1.getSocketServer)()?.emit('alert:new', alert);
        }
        const io = (0, socketServer_1.getSocketServer)();
        io?.emit('robot:update', robot);
        io?.emit('sensor:update', { timestamp: ts, ...payload });
        if (payload.battery !== undefined)
            io?.emit('battery:update', { robotId: payload.robotId, battery: payload.battery, timestamp: ts });
        logger_1.logger.info(`[Sensor] ${payload.robotId} — bat:${payload.battery}% dist:${payload.distance}cm`);
        res.json((0, response_1.successResponse)('Sensor data ingested', robot));
    }
    catch (err) {
        next(err);
    }
}
async function getSensorHistory(req, res, next) {
    try {
        const limit = parseInt(req.query['limit'] || '100', 10);
        const items = await robotService_1.sensorService.getHistory(req.params['robotId'], limit);
        res.json((0, response_1.successResponse)('Sensor history fetched', items, { total: items.length }));
    }
    catch (err) {
        next(err);
    }
}
//# sourceMappingURL=sensorController.js.map