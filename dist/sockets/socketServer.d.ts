import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';
export declare function initSocketServer(httpServer: HTTPServer): SocketIOServer;
export declare function getSocketServer(): SocketIOServer | null;
export declare function emitRobotUpdate(robot: Record<string, unknown>): void;
export declare function emitAlert(alert: Record<string, unknown>): void;
export declare function emitSystemStatus(status: Record<string, unknown>): void;
//# sourceMappingURL=socketServer.d.ts.map