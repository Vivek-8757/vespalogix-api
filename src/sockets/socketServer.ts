import { Server as SocketIOServer, Socket } from 'socket.io';
import { Server as HTTPServer } from 'http';
import { logger } from '../utils/logger';
import { config } from '../config/config';

let io: SocketIOServer | null = null;

export function initSocketServer(httpServer: HTTPServer): SocketIOServer {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin:  config.cors.origin,
      methods: ['GET', 'POST'],
    },
    transports: ['websocket', 'polling'],
    pingTimeout:  30000,
    pingInterval: 10000,
  });

  io.on('connection', (socket: Socket) => {
    const clientIP = socket.handshake.address;
    logger.info(`[Socket.IO] Client connected: ${socket.id} from ${clientIP}`);

    // Send current server status on connect
    socket.emit('system:status', {
      status:    'online',
      timestamp: new Date().toISOString(),
      message:   'Connected to Vespalogix real-time server',
    });

    // ── Client → Server events ───────────────────────────────

    // Subscribe to specific robot's updates
    socket.on('subscribe:robot', (robotId: string) => {
      socket.join(`robot:${robotId}`);
      logger.debug(`[Socket.IO] ${socket.id} subscribed to robot:${robotId}`);
    });

    // Unsubscribe from robot updates
    socket.on('unsubscribe:robot', (robotId: string) => {
      socket.leave(`robot:${robotId}`);
    });

    // Client ping
    socket.on('ping', () => {
      socket.emit('pong', { timestamp: new Date().toISOString() });
    });

    socket.on('disconnect', (reason) => {
      logger.info(`[Socket.IO] Client disconnected: ${socket.id} — reason: ${reason}`);
    });

    socket.on('error', (err) => {
      logger.error(`[Socket.IO] Error on ${socket.id}: ${err.message}`);
    });
  });

  logger.info('[Socket.IO] Server initialized — listening for connections');
  return io;
}

export function getSocketServer(): SocketIOServer | null {
  return io;
}

// ── Broadcast helpers ────────────────────────────────────────
export function emitRobotUpdate(robot: Record<string, unknown>): void {
  if (!io) return;
  io.emit('robot:update', robot);
  io.to(`robot:${robot['robotId']}`).emit('robot:detail', robot);
}

export function emitAlert(alert: Record<string, unknown>): void {
  io?.emit('alert:new', alert);
}

export function emitSystemStatus(status: Record<string, unknown>): void {
  io?.emit('system:status', status);
}
