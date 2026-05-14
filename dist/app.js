"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const helmet_1 = __importDefault(require("helmet"));
const cors_1 = __importDefault(require("cors"));
const morgan_1 = __importDefault(require("morgan"));
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const config_1 = require("./config/config");
const swagger_1 = require("./config/swagger");
const rateLimiter_1 = require("./middleware/rateLimiter");
const errorHandler_1 = require("./middleware/errorHandler");
const logger_1 = require("./utils/logger");
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const robotRoutes_1 = __importDefault(require("./routes/robotRoutes"));
const sensorRoutes_1 = __importDefault(require("./routes/sensorRoutes"));
const rfidRoutes_1 = __importDefault(require("./routes/rfidRoutes"));
const controlRoutes_1 = __importDefault(require("./routes/controlRoutes"));
const analyticsRoutes_1 = __importDefault(require("./routes/analyticsRoutes"));
const alertRoutes_1 = __importDefault(require("./routes/alertRoutes"));
const app = (0, express_1.default)();
app.use((0, helmet_1.default)({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
}));
app.use((0, cors_1.default)({
    origin: config_1.config.cors.origin,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key'],
}));
app.use(express_1.default.json({ limit: '1mb' }));
app.use(express_1.default.urlencoded({ extended: true }));
app.use((0, morgan_1.default)(':method :url :status :res[content-length] - :response-time ms', {
    stream: logger_1.httpLogStream,
}));
app.use('/api', rateLimiter_1.rateLimiter);
app.get('/health', (_req, res) => {
    res.json({
        status: 'healthy',
        service: 'vespalogix-api',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        uptime: Math.floor(process.uptime()),
    });
});
app.use('/api-docs', swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(swagger_1.swaggerSpec, {
    explorer: true,
    customSiteTitle: 'Vespalogix API Docs',
    customCss: `.swagger-ui .topbar { background: #020814; } .swagger-ui .topbar-wrapper img { display: none; } .swagger-ui .topbar-wrapper::before { content: "VESPALOGIX API"; color: #00f5ff; font-family: monospace; font-size: 18px; font-weight: bold; }`,
}));
const API = '/api';
app.use(`${API}/auth`, authRoutes_1.default);
app.use(`${API}/robots`, robotRoutes_1.default);
app.use(`${API}/sensors`, sensorRoutes_1.default);
app.use(`${API}/rfid`, rfidRoutes_1.default);
app.use(`${API}/control`, controlRoutes_1.default);
app.use(`${API}/analytics`, analyticsRoutes_1.default);
app.use(`${API}/alerts`, alertRoutes_1.default);
app.get(`${API}`, (_req, res) => {
    res.json({
        success: true,
        message: 'Vespalogix IoT Robotics API',
        version: '1.0.0',
        docs: '/api-docs',
        health: '/health',
        endpoints: {
            auth: `${API}/auth`,
            robots: `${API}/robots`,
            sensors: `${API}/sensors`,
            rfid: `${API}/rfid`,
            control: `${API}/control`,
            analytics: `${API}/analytics`,
            alerts: `${API}/alerts`,
        },
    });
});
app.use(errorHandler_1.notFoundHandler);
app.use(errorHandler_1.errorHandler);
exports.default = app;
//# sourceMappingURL=app.js.map