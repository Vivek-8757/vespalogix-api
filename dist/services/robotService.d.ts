import { Robot, ESP32Payload, Alert, ActivityLog, RFIDScan, BatteryLog, ZoneLog, SensorLog } from '../models/types';
export declare const robotService: {
    getAll(): Promise<Robot[]>;
    getById(robotId: string): Promise<Robot | null>;
    upsert(robotId: string, data: Partial<Robot>): Promise<Robot>;
    applyESP32Payload(payload: ESP32Payload): Promise<Robot>;
    delete(robotId: string): Promise<void>;
    applyCommand(robotId: string, command: string): Partial<Robot>;
};
export declare const alertService: {
    create(data: Omit<Alert, "alertId" | "timestamp">): Promise<Alert>;
    getAll(robotId?: string): Promise<Alert[]>;
};
export declare const activityService: {
    log(data: Omit<ActivityLog, "logId" | "timestamp">): Promise<ActivityLog>;
    getByRobot(robotId: string, limit?: number): Promise<ActivityLog[]>;
};
export declare const rfidService: {
    scan(data: RFIDScan): Promise<RFIDScan>;
    getLogs(robotId: string, limit?: number): Promise<RFIDScan[]>;
};
export declare const sensorService: {
    update(data: SensorLog): Promise<SensorLog>;
    getHistory(robotId: string, limit?: number): Promise<SensorLog[]>;
};
export declare const batteryService: {
    log(data: BatteryLog): Promise<BatteryLog>;
    getHistory(robotId: string, limit?: number): Promise<BatteryLog[]>;
};
export declare const zoneService: {
    log(data: ZoneLog): Promise<ZoneLog>;
};
//# sourceMappingURL=robotService.d.ts.map