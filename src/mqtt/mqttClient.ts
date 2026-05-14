import mqtt, { MqttClient } from 'mqtt';
import { config } from '../config/config';
import { logger } from '../utils/logger';
import { robotService } from '../services/robotService';
import { emitRobotUpdate, emitAlert } from '../sockets/socketServer';
import { ESP32Payload } from '../models/types';

let client: MqttClient | null = null;

export function initMQTT(): void {
  if (!config.mqtt.brokerUrl || config.mqtt.brokerUrl === 'mqtt://localhost:1883') {
    logger.warn('[MQTT] No broker configured — MQTT disabled (set MQTT_BROKER_URL to enable)');
    return;
  }

  const opts: mqtt.IClientOptions = {
    clientId: `${config.mqtt.clientId}-${Date.now()}`,
    clean:    true,
    reconnectPeriod: 5000,
    connectTimeout:  10000,
  };

  if (config.mqtt.username) {
    opts.username = config.mqtt.username;
    opts.password = config.mqtt.password;
  }

  try {
    client = mqtt.connect(config.mqtt.brokerUrl, opts);
  } catch (err) {
    logger.error(`[MQTT] Connection failed: ${err}`);
    return;
  }

  client.on('connect', () => {
    logger.info(`[MQTT] Connected to broker: ${config.mqtt.brokerUrl}`);
    // Subscribe to robot data topic
    client!.subscribe(config.mqtt.topics.data, { qos: 1 }, (err) => {
      if (err) logger.error(`[MQTT] Subscribe error: ${err.message}`);
      else logger.info(`[MQTT] Subscribed to: ${config.mqtt.topics.data}`);
    });
    client!.subscribe(config.mqtt.topics.alerts, { qos: 1 });
  });

  client.on('message', async (topic: string, payload: Buffer) => {
    try {
      const data = JSON.parse(payload.toString()) as ESP32Payload;

      if (topic === config.mqtt.topics.data) {
        logger.debug(`[MQTT] Data from ${data.robotId}`);
        const robot = await robotService.applyESP32Payload(data);
        emitRobotUpdate(robot as unknown as Record<string, unknown>);
      }

      if (topic === config.mqtt.topics.alerts) {
        logger.warn(`[MQTT] Alert received: ${JSON.stringify(data)}`);
        emitAlert(data as unknown as Record<string, unknown>);
      }
    } catch (err) {
      logger.error(`[MQTT] Message parse error on ${topic}: ${err}`);
    }
  });

  client.on('error', (err) => {
    logger.error(`[MQTT] Error: ${err.message}`);
  });

  client.on('offline', () => {
    logger.warn('[MQTT] Broker offline — will retry');
  });

  client.on('reconnect', () => {
    logger.info('[MQTT] Reconnecting...');
  });
}

export function getMQTTClient(): MqttClient | null {
  return client;
}

export function publishMQTT(topic: string, payload: Record<string, unknown>): void {
  if (!client?.connected) {
    logger.warn('[MQTT] Not connected — cannot publish');
    return;
  }
  client.publish(topic, JSON.stringify(payload), { qos: 1 });
}

export function disconnectMQTT(): void {
  if (client) {
    client.end();
    logger.info('[MQTT] Disconnected');
  }
}
