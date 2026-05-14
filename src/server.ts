import http from 'http';
import app from './app';
import { config } from './config/config';
import { logger } from './utils/logger';
import { initSocketServer } from './sockets/socketServer';
import { initMQTT } from './mqtt/mqttClient';
import { testDynamoConnection } from './config/dynamodb';

const server = http.createServer(app);

// ── Initialize subsystems ────────────────────────────────────
async function startServer() {
  logger.info('Starting Vespalogix Backend...');

  // 1. Test DynamoDB connection
  await testDynamoConnection();

  // 2. Start Socket.IO
  initSocketServer(server);

  // 3. Start MQTT
  initMQTT();

  // 4. Start Express server
  server.listen(config.port, () => {
    logger.info(`[Server] API is running at http://localhost:${config.port}/api`);
    logger.info(`[Server] Swagger Docs at http://localhost:${config.port}/api-docs`);
    logger.info(`[Server] Environment: ${config.env}`);
  });
}

// ── Graceful shutdown ────────────────────────────────────────
const shutdown = (signal: string) => {
  logger.info(`[Server] Received ${signal} — shutting down gracefully`);
  server.close(() => {
    logger.info('[Server] HTTP server closed');
    process.exit(0);
  });
  
  // Force close after 10s
  setTimeout(() => {
    logger.error('[Server] Force shutdown due to timeout');
    process.exit(1);
  }, 10000).unref();
};

process.on('SIGINT',  () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer().catch(err => {
  logger.error(`[Server] Startup failed: ${err.message}`, { stack: err.stack });
  process.exit(1);
});
