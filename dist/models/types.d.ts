export type RobotStatus = 'online' | 'offline' | 'charging' | 'idle' | 'error';
export type RobotZone = 'A' | 'B' | 'C' | 'D';
export type Direction = 'FORWARD' | 'BACKWARD' | 'LEFT' | 'RIGHT' | 'STOP';
export type ForkliftState = 'UP' | 'DOWN' | 'IDLE' | 'MOVING';
export type MotorState = 'MOVING' | 'STOPPED' | 'REVERSING' | 'TURNING';
export type AlertSeverity = 'info' | 'warning' | 'error' | 'critical';
export interface Robot {
    robotId: string;
    status: RobotStatus;
    battery: number;
    zone: RobotZone;
    task: string;
    speed: number;
    direction: Direction;
    forklift: ForkliftState;
    rfidTag: string;
    ultrasonicDist: number;
    leftIR: number;
    rightIR: number;
    motorStatus: MotorState;
    obstacleDetected: boolean;
    signalStrength: number;
    connectionType: 'WiFi' | 'BLE' | 'Simulated';
    isReal: boolean;
    positionX: number;
    positionY: number;
    lastUpdated: string;
    createdAt: string;
}
export interface ESP32Payload {
    robotId: string;
    distance?: number;
    rfid?: string;
    leftIR?: number;
    rightIR?: number;
    motorStatus?: MotorState;
    forklift?: ForkliftState;
    zone?: RobotZone;
    battery?: number;
    direction?: Direction;
    speed?: number;
    signalStrength?: number;
    timestamp?: string;
}
export interface SensorLog {
    robotId: string;
    timestamp: string;
    sensorType: string;
    sensorName: string;
    reading: string;
    unit: string;
    status: 'active' | 'inactive' | 'error';
    health: 'HEALTHY' | 'WARNING' | 'CRITICAL' | 'OFFLINE';
    activity: number;
}
export interface RFIDScan {
    robotId: string;
    rfidTag: string;
    timestamp: string;
    zone: RobotZone;
    location?: string;
}
export interface ActivityLog {
    logId: string;
    robotId: string;
    type: string;
    message: string;
    detail: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    timestamp: string;
}
export interface BatteryLog {
    robotId: string;
    timestamp: string;
    level: number;
    voltage?: number;
    status: 'normal' | 'low' | 'critical' | 'charging';
}
export interface ZoneLog {
    robotId: string;
    timestamp: string;
    fromZone: RobotZone;
    toZone: RobotZone;
    rfidTag?: string;
}
export interface Alert {
    alertId: string;
    robotId: string;
    type: 'warning' | 'error' | 'info' | 'success';
    severity: AlertSeverity;
    message: string;
    detail?: string;
    acknowledged: boolean;
    timestamp: string;
}
export interface RobotCommand {
    robotId: string;
    command: 'START' | 'STOP' | 'EMERGENCY_STOP' | 'FORKLIFT_UP' | 'FORKLIFT_DOWN' | 'RESET';
    timestamp: string;
    issuedBy: string;
    params?: Record<string, unknown>;
}
export interface ApiResponse<T = unknown> {
    success: boolean;
    message: string;
    data?: T;
    error?: string;
    meta?: {
        total?: number;
        page?: number;
        limit?: number;
        timestamp: string;
    };
}
export interface JWTPayload {
    userId: string;
    email: string;
    role: 'admin' | 'operator' | 'viewer';
    iat?: number;
    exp?: number;
}
//# sourceMappingURL=types.d.ts.map