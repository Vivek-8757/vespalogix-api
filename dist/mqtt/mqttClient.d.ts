import { MqttClient } from 'mqtt';
export declare function initMQTT(): void;
export declare function getMQTTClient(): MqttClient | null;
export declare function publishMQTT(topic: string, payload: Record<string, unknown>): void;
export declare function disconnectMQTT(): void;
//# sourceMappingURL=mqttClient.d.ts.map