"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.startRobot = startRobot;
exports.stopRobot = stopRobot;
exports.emergencyStop = emergencyStop;
exports.forkliftUp = forkliftUp;
exports.forkliftDown = forkliftDown;
const robotService_1 = require("../services/robotService");
const response_1 = require("../utils/response");
const socketServer_1 = require("../sockets/socketServer");
const logger_1 = require("../utils/logger");
const mqttClient_1 = require("../mqtt/mqttClient");
const config_1 = require("../config/config");
async function handleCommand(robotId, command, issuedBy) {
    const updates = robotService_1.robotService.applyCommand(robotId, command);
    const robot = await robotService_1.robotService.upsert(robotId, updates);
    await robotService_1.activityService.log({
        robotId,
        type: command.toLowerCase(),
        message: `Command ${command} executed`,
        detail: `Issued by ${issuedBy}`,
        severity: command === 'EMERGENCY_STOP' ? 'critical' : 'medium',
    });
    const io = (0, socketServer_1.getSocketServer)();
    io?.emit('robot:update', robot);
    io?.emit('robot:command', { robotId, command, issuedBy, timestamp: (0, response_1.nowISO)() });
    const mqtt = (0, mqttClient_1.getMQTTClient)();
    if (mqtt?.connected) {
        mqtt.publish(config_1.config.mqtt.topics.control, JSON.stringify({ robotId, command, timestamp: (0, response_1.nowISO)() }));
    }
    logger_1.logger.info(`[Control] ${command} → ${robotId} by ${issuedBy}`);
}
async function handleEmergencyStop(robotId, issuedBy) {
    await handleCommand(robotId, 'EMERGENCY_STOP', issuedBy);
    const alert = await robotService_1.alertService.create({
        robotId, type: 'error', severity: 'critical',
        message: 'Emergency stop triggered',
        detail: `Issued by ${issuedBy}`,
        acknowledged: false,
    });
    (0, socketServer_1.getSocketServer)()?.emit('alert:new', alert);
}
async function startRobot(req, res, next) {
    try {
        const { robotId } = req.body;
        if (!robotId) {
            res.status(400).json((0, response_1.errorResponse)('robotId required'));
            return;
        }
        await handleCommand(robotId, 'START', req.user?.email ?? 'api');
        res.json((0, response_1.successResponse)(`Robot ${robotId} started`));
    }
    catch (err) {
        next(err);
    }
}
async function stopRobot(req, res, next) {
    try {
        const { robotId } = req.body;
        if (!robotId) {
            res.status(400).json((0, response_1.errorResponse)('robotId required'));
            return;
        }
        await handleCommand(robotId, 'STOP', req.user?.email ?? 'api');
        res.json((0, response_1.successResponse)(`Robot ${robotId} stopped`));
    }
    catch (err) {
        next(err);
    }
}
async function emergencyStop(req, res, next) {
    try {
        const { robotId } = req.body;
        if (!robotId) {
            res.status(400).json((0, response_1.errorResponse)('robotId required'));
            return;
        }
        await handleEmergencyStop(robotId, req.user?.email ?? 'api');
        res.json((0, response_1.successResponse)(`Emergency stop executed on ${robotId}`));
    }
    catch (err) {
        next(err);
    }
}
async function forkliftUp(req, res, next) {
    try {
        const { robotId } = req.body;
        if (!robotId) {
            res.status(400).json((0, response_1.errorResponse)('robotId required'));
            return;
        }
        await handleCommand(robotId, 'FORKLIFT_UP', req.user?.email ?? 'api');
        res.json((0, response_1.successResponse)(`Forklift raised on ${robotId}`));
    }
    catch (err) {
        next(err);
    }
}
async function forkliftDown(req, res, next) {
    try {
        const { robotId } = req.body;
        if (!robotId) {
            res.status(400).json((0, response_1.errorResponse)('robotId required'));
            return;
        }
        await handleCommand(robotId, 'FORKLIFT_DOWN', req.user?.email ?? 'api');
        res.json((0, response_1.successResponse)(`Forklift lowered on ${robotId}`));
    }
    catch (err) {
        next(err);
    }
}
//# sourceMappingURL=controlController.js.map