import express from 'express';
import helmet  from 'helmet';
import cors    from 'cors';
import morgan  from 'morgan';
import swaggerUi from 'swagger-ui-express';

import { config }        from './config/config';
import { swaggerSpec }   from './config/swagger';
import { rateLimiter }   from './middleware/rateLimiter';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { httpLogStream } from './utils/logger';

// ── Route imports ────────────────────────────────────────────
import authRoutes      from './routes/authRoutes';
import robotRoutes     from './routes/robotRoutes';
import sensorRoutes    from './routes/sensorRoutes';
import rfidRoutes      from './routes/rfidRoutes';
import controlRoutes   from './routes/controlRoutes';
import analyticsRoutes from './routes/analyticsRoutes';
import alertRoutes     from './routes/alertRoutes';

const app = express();

// ── Security & CORS ──────────────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: false,   // Disabled so Swagger UI works
  crossOriginEmbedderPolicy: false,
}));
app.use(cors({
  origin:  config.cors.origin,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key'],
}));

// ── Body parsing ─────────────────────────────────────────────
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// ── HTTP request logging (morgan → winston) ──────────────────
app.use(morgan(':method :url :status :res[content-length] - :response-time ms', {
  stream: httpLogStream,
}));

// ── Rate limiting ─────────────────────────────────────────────
app.use('/api', rateLimiter);

// ── Health check ─────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({
    status:    'healthy',
    service:   'vespalogix-api',
    version:   '1.0.0',
    timestamp: new Date().toISOString(),
    uptime:    Math.floor(process.uptime()),
  });
});

// ── Swagger UI ───────────────────────────────────────────────
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  explorer: true,
  customSiteTitle: 'Vespalogix API Docs',
  customCss: `.swagger-ui .topbar { background: #020814; } .swagger-ui .topbar-wrapper img { display: none; } .swagger-ui .topbar-wrapper::before { content: "VESPALOGIX API"; color: #00f5ff; font-family: monospace; font-size: 18px; font-weight: bold; }`,
}));

// ── API Routes ───────────────────────────────────────────────
const API = '/api';
app.use(`${API}/auth`,      authRoutes);
app.use(`${API}/robots`,    robotRoutes);
app.use(`${API}/sensors`,   sensorRoutes);
app.use(`${API}/rfid`,      rfidRoutes);
app.use(`${API}/control`,   controlRoutes);
app.use(`${API}/analytics`, analyticsRoutes);
app.use(`${API}/alerts`,    alertRoutes);

// ── API index ─────────────────────────────────────────────────
app.get(`${API}`, (_req, res) => {
  res.json({
    success: true,
    message: 'Vespalogix IoT Robotics API',
    version: '1.0.0',
    docs:    '/api-docs',
    health:  '/health',
    endpoints: {
      auth:      `${API}/auth`,
      robots:    `${API}/robots`,
      sensors:   `${API}/sensors`,
      rfid:      `${API}/rfid`,
      control:   `${API}/control`,
      analytics: `${API}/analytics`,
      alerts:    `${API}/alerts`,
    },
  });
});

// ── Error handling ────────────────────────────────────────────
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
