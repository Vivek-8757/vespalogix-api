"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initSocketServer = initSocketServer;
exports.getSocketServer = getSocketServer;
exports.emitRobotUpdate = emitRobotUpdate;
exports.emitAlert = emitAlert;
exports.emitSystemStatus = emitSystemStatus;
const socket_io_1 = require("socket.io");
const logger_1 = require("../utils/logger");
const config_1 = require("../config/config");
let io = null;
function initSocketServer(httpServer) {
    io = new socket_io_1.Server(httpServer, {
        cors: {
            origin: config_1.config.cors.origin,
            methods: ['GET', 'POST'],
        },
        transports: ['websocket', 'polling'],
        pingTimeout: 30000,
        pingInterval: 10000,
    });
    io.on('connection', (socket) => {
        const clientIP = socket.handshake.address;
        logger_1.logger.info(`[Socket.IO] Client connected: ${socket.id} from ${clientIP}`);
        socket.emit('system:status', {
            status: 'online',
            timestamp: new Date().toISOString(),
            message: 'Connected to Vespalogix real-time server',
        });
        socket.on('subscribe:robot', (robotId) => {
            socket.join(`robot:${robotId}`);
            logger_1.logger.debug(`[Socket.IO] ${socket.id} subscribed to robot:${robotId}`);
        });
        socket.on('unsubscribe:robot', (robotId) => {
            socket.leave(`robot:${robotId}`);
        });
        socket.on('ping', () => {
            socket.emit('pong', { timestamp: new Date().toISOString() });
        });
        socket.on('disconnect', (reason) => {
            logger_1.logger.info(`[Socket.IO] Client disconnected: ${socket.id} — reason: ${reason}`);
        });
        socket.on('error', (err) => {
            logger_1.logger.error(`[Socket.IO] Error on ${socket.id}: ${err.message}`);
        });
    });
    logger_1.logger.info('[Socket.IO] Server initialized — listening for connections');
    return io;
}
function getSocketServer() {
    return io;
}
function emitRobotUpdate(robot) {
    if (!io)
        return;
    io.emit('robot:update', robot);
    io.to(`robot:${robot['robotId']}`).emit('robot:detail', robot);
}
function emitAlert(alert) {
    io?.emit('alert:new', alert);
}
function emitSystemStatus(status) {
    io?.emit('system:status', status);
}
//# sourceMappingURL=socketServer.js.map