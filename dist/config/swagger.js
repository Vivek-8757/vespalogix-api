"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.swaggerSpec = void 0;
const swagger_jsdoc_1 = __importDefault(require("swagger-jsdoc"));
const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Vespalogix IoT Robotics API',
            version: '1.0.0',
            description: 'Enterprise-grade backend API for the Vespalogix warehouse robotics platform. ' +
                'Supports ESP32 real-time data ingestion, robot control, analytics, alerts, and Socket.IO live updates.',
            contact: { name: 'Vespalogix Systems', email: 'admin@vespalogix.com' },
            license: { name: 'MIT' },
        },
        servers: [
            { url: 'http://localhost:8080', description: 'Local Development' },
            { url: 'https://api.vespalogix.io', description: 'Production' },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                    description: 'JWT token — obtain from POST /api/auth/login',
                },
                apiKeyAuth: {
                    type: 'apiKey',
                    in: 'header',
                    name: 'x-api-key',
                    description: 'ESP32 static API key',
                },
            },
            schemas: {
                ApiResponse: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean' },
                        message: { type: 'string' },
                        data: { type: 'object' },
                        meta: {
                            type: 'object',
                            properties: {
                                total: { type: 'integer' },
                                timestamp: { type: 'string', format: 'date-time' },
                            },
                        },
                    },
                },
                ESP32Payload: {
                    type: 'object',
                    required: ['robotId'],
                    properties: {
                        robotId: { type: 'string', example: 'VESPA-MAIN' },
                        distance: { type: 'number', example: 24 },
                        rfid: { type: 'string', example: 'A1B2C3' },
                        leftIR: { type: 'integer', example: 1 },
                        rightIR: { type: 'integer', example: 0 },
                        motorStatus: { type: 'string', enum: ['MOVING', 'STOPPED', 'REVERSING', 'TURNING'] },
                        forklift: { type: 'string', enum: ['UP', 'DOWN', 'IDLE', 'MOVING'] },
                        zone: { type: 'string', enum: ['A', 'B', 'C', 'D'] },
                        battery: { type: 'integer', example: 82 },
                        direction: { type: 'string', enum: ['FORWARD', 'BACKWARD', 'LEFT', 'RIGHT', 'STOP'] },
                        speed: { type: 'number', example: 15 },
                        timestamp: { type: 'string', format: 'date-time' },
                    },
                },
                Robot: {
                    type: 'object',
                    properties: {
                        robotId: { type: 'string' },
                        status: { type: 'string', enum: ['online', 'offline', 'charging', 'idle', 'error'] },
                        battery: { type: 'integer' },
                        zone: { type: 'string' },
                        task: { type: 'string' },
                        speed: { type: 'number' },
                        direction: { type: 'string' },
                        forklift: { type: 'string' },
                        motorStatus: { type: 'string' },
                        obstacleDetected: { type: 'boolean' },
                        lastUpdated: { type: 'string', format: 'date-time' },
                    },
                },
                Alert: {
                    type: 'object',
                    properties: {
                        alertId: { type: 'string' },
                        robotId: { type: 'string' },
                        type: { type: 'string' },
                        severity: { type: 'string' },
                        message: { type: 'string' },
                        acknowledged: { type: 'boolean' },
                        timestamp: { type: 'string', format: 'date-time' },
                    },
                },
            },
        },
        tags: [
            { name: 'Auth', description: 'Authentication' },
            { name: 'Robots', description: 'Robot fleet management' },
            { name: 'Sensors', description: 'Sensor data ingestion' },
            { name: 'RFID', description: 'RFID scan management' },
            { name: 'Control', description: 'Robot control commands' },
            { name: 'Analytics', description: 'Fleet analytics' },
            { name: 'Alerts', description: 'Alerts and notifications' },
        ],
    },
    apis: ['./src/routes/*.ts', './src/controllers/*.ts'],
};
exports.swaggerSpec = (0, swagger_jsdoc_1.default)(options);
//# sourceMappingURL=swagger.js.map