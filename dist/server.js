"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const http_1 = __importDefault(require("http"));
const app_1 = __importDefault(require("./app"));
const config_1 = require("./config/config");
const logger_1 = require("./utils/logger");
const socketServer_1 = require("./sockets/socketServer");
const mqttClient_1 = require("./mqtt/mqttClient");
const dynamodb_1 = require("./config/dynamodb");
const server = http_1.default.createServer(app_1.default);
async function startServer() {
    logger_1.logger.info('Starting Vespalogix Backend...');
    await (0, dynamodb_1.testDynamoConnection)();
    (0, socketServer_1.initSocketServer)(server);
    (0, mqttClient_1.initMQTT)();
    server.listen(config_1.config.port, () => {
        logger_1.logger.info(`[Server] API is running at http://localhost:${config_1.config.port}/api`);
        logger_1.logger.info(`[Server] Swagger Docs at http://localhost:${config_1.config.port}/api-docs`);
        logger_1.logger.info(`[Server] Environment: ${config_1.config.env}`);
    });
}
const shutdown = (signal) => {
    logger_1.logger.info(`[Server] Received ${signal} — shutting down gracefully`);
    server.close(() => {
        logger_1.logger.info('[Server] HTTP server closed');
        process.exit(0);
    });
    setTimeout(() => {
        logger_1.logger.error('[Server] Force shutdown due to timeout');
        process.exit(1);
    }, 10000).unref();
};
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
startServer().catch(err => {
    logger_1.logger.error(`[Server] Startup failed: ${err.message}`, { stack: err.stack });
    process.exit(1);
});
//# sourceMappingURL=server.js.map