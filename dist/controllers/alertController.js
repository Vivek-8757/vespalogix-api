"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAlert = createAlert;
exports.getAlerts = getAlerts;
const robotService_1 = require("../services/robotService");
const response_1 = require("../utils/response");
const socketServer_1 = require("../sockets/socketServer");
async function createAlert(req, res, next) {
    try {
        const { robotId, type, severity, message, detail } = req.body;
        if (!robotId || !message) {
            res.status(400).json((0, response_1.errorResponse)('robotId and message required'));
            return;
        }
        const alert = await robotService_1.alertService.create({ robotId, type, severity, message, detail, acknowledged: false });
        (0, socketServer_1.getSocketServer)()?.emit('alert:new', alert);
        res.status(201).json((0, response_1.successResponse)('Alert created', alert));
    }
    catch (err) {
        next(err);
    }
}
async function getAlerts(req, res, next) {
    try {
        const robotId = req.query['robotId'];
        const alerts = await robotService_1.alertService.getAll(robotId);
        res.json((0, response_1.successResponse)('Alerts fetched', alerts, { total: alerts.length }));
    }
    catch (err) {
        next(err);
    }
}
//# sourceMappingURL=alertController.js.map