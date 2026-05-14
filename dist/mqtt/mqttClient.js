"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initMQTT = initMQTT;
exports.getMQTTClient = getMQTTClient;
exports.publishMQTT = publishMQTT;
exports.disconnectMQTT = disconnectMQTT;
const mqtt_1 = __importDefault(require("mqtt"));
const config_1 = require("../config/config");
const logger_1 = require("../utils/logger");
const robotService_1 = require("../services/robotService");
const socketServer_1 = require("../sockets/socketServer");
let client = null;
function initMQTT() {
    if (!config_1.config.mqtt.brokerUrl || config_1.config.mqtt.brokerUrl === 'mqtt://localhost:1883') {
        logger_1.logger.warn('[MQTT] No broker configured — MQTT disabled (set MQTT_BROKER_URL to enable)');
        return;
    }
    const opts = {
        clientId: `${config_1.config.mqtt.clientId}-${Date.now()}`,
        clean: true,
        reconnectPeriod: 5000,
        connectTimeout: 10000,
    };
    if (config_1.config.mqtt.username) {
        opts.username = config_1.config.mqtt.username;
        opts.password = config_1.config.mqtt.password;
    }
    try {
        client = mqtt_1.default.connect(config_1.config.mqtt.brokerUrl, opts);
    }
    catch (err) {
        logger_1.logger.error(`[MQTT] Connection failed: ${err}`);
        return;
    }
    client.on('connect', () => {
        logger_1.logger.info(`[MQTT] Connected to broker: ${config_1.config.mqtt.brokerUrl}`);
        client.subscribe(config_1.config.mqtt.topics.data, { qos: 1 }, (err) => {
            if (err)
                logger_1.logger.error(`[MQTT] Subscribe error: ${err.message}`);
            else
                logger_1.logger.info(`[MQTT] Subscribed to: ${config_1.config.mqtt.topics.data}`);
        });
        client.subscribe(config_1.config.mqtt.topics.alerts, { qos: 1 });
    });
    client.on('message', async (topic, payload) => {
        try {
            const data = JSON.parse(payload.toString());
            if (topic === config_1.config.mqtt.topics.data) {
                logger_1.logger.debug(`[MQTT] Data from ${data.robotId}`);
                const robot = await robotService_1.robotService.applyESP32Payload(data);
                (0, socketServer_1.emitRobotUpdate)(robot);
            }
            if (topic === config_1.config.mqtt.topics.alerts) {
                logger_1.logger.warn(`[MQTT] Alert received: ${JSON.stringify(data)}`);
                (0, socketServer_1.emitAlert)(data);
            }
        }
        catch (err) {
            logger_1.logger.error(`[MQTT] Message parse error on ${topic}: ${err}`);
        }
    });
    client.on('error', (err) => {
        logger_1.logger.error(`[MQTT] Error: ${err.message}`);
    });
    client.on('offline', () => {
        logger_1.logger.warn('[MQTT] Broker offline — will retry');
    });
    client.on('reconnect', () => {
        logger_1.logger.info('[MQTT] Reconnecting...');
    });
}
function getMQTTClient() {
    return client;
}
function publishMQTT(topic, payload) {
    if (!client?.connected) {
        logger_1.logger.warn('[MQTT] Not connected — cannot publish');
        return;
    }
    client.publish(topic, JSON.stringify(payload), { qos: 1 });
}
function disconnectMQTT() {
    if (client) {
        client.end();
        logger_1.logger.info('[MQTT] Disconnected');
    }
}
//# sourceMappingURL=mqttClient.js.map