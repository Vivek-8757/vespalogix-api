"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.saveRFIDScan = saveRFIDScan;
exports.getRFIDLogs = getRFIDLogs;
const robotService_1 = require("../services/robotService");
const response_1 = require("../utils/response");
const socketServer_1 = require("../sockets/socketServer");
const logger_1 = require("../utils/logger");
async function saveRFIDScan(req, res, next) {
    try {
        const scan = await robotService_1.rfidService.scan(req.body);
        (0, socketServer_1.getSocketServer)()?.emit('rfid:scan', scan);
        logger_1.logger.info(`[RFID] ${req.body.robotId} scanned tag ${req.body.rfidTag} in Zone ${req.body.zone}`);
        res.json((0, response_1.successResponse)('RFID scan saved', scan));
    }
    catch (err) {
        next(err);
    }
}
async function getRFIDLogs(req, res, next) {
    try {
        const limit = parseInt(req.query['limit'] || '50', 10);
        const logs = await robotService_1.rfidService.getLogs(req.params['robotId'], limit);
        res.json((0, response_1.successResponse)('RFID logs fetched', logs, { total: logs.length }));
    }
    catch (err) {
        next(err);
    }
}
//# sourceMappingURL=rfidController.js.map