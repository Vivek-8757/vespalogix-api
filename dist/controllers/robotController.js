"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllRobots = getAllRobots;
exports.getRobotById = getRobotById;
exports.createRobot = createRobot;
exports.updateRobot = updateRobot;
exports.deleteRobot = deleteRobot;
const robotService_1 = require("../services/robotService");
const response_1 = require("../utils/response");
const logger_1 = require("../utils/logger");
const socketServer_1 = require("../sockets/socketServer");
async function getAllRobots(req, res, next) {
    try {
        const robots = await robotService_1.robotService.getAll();
        res.json((0, response_1.successResponse)('Robots fetched', robots, { total: robots.length }));
    }
    catch (err) {
        next(err);
    }
}
async function getRobotById(req, res, next) {
    try {
        const robot = await robotService_1.robotService.getById(req.params['robotId']);
        if (!robot) {
            res.status(404).json((0, response_1.errorResponse)('Robot not found'));
            return;
        }
        res.json((0, response_1.successResponse)('Robot fetched', robot));
    }
    catch (err) {
        next(err);
    }
}
async function createRobot(req, res, next) {
    try {
        const { robotId, ...rest } = req.body;
        if (!robotId) {
            res.status(400).json((0, response_1.errorResponse)('robotId is required'));
            return;
        }
        const existing = await robotService_1.robotService.getById(robotId);
        if (existing) {
            res.status(409).json((0, response_1.errorResponse)(`Robot ${robotId} already exists`));
            return;
        }
        const robot = await robotService_1.robotService.upsert(robotId, { ...rest, robotId });
        logger_1.logger.info(`[Robot] Created: ${robotId}`);
        res.status(201).json((0, response_1.successResponse)('Robot created successfully', robot));
    }
    catch (err) {
        next(err);
    }
}
async function updateRobot(req, res, next) {
    try {
        const { robotId, ...data } = req.body;
        if (!robotId) {
            res.status(400).json((0, response_1.errorResponse)('robotId is required'));
            return;
        }
        const robot = await robotService_1.robotService.upsert(robotId, data);
        const io = (0, socketServer_1.getSocketServer)();
        io?.emit('robot:update', robot);
        res.json((0, response_1.successResponse)('Robot updated successfully', robot));
    }
    catch (err) {
        next(err);
    }
}
async function deleteRobot(req, res, next) {
    try {
        await robotService_1.robotService.delete(req.params['robotId']);
        res.json((0, response_1.successResponse)(`Robot ${req.params['robotId']} deleted`));
    }
    catch (err) {
        next(err);
    }
}
//# sourceMappingURL=robotController.js.map