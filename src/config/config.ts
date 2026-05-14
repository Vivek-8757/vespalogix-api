import dotenv from 'dotenv';
dotenv.config();

// ── Validation helpers ───────────────────────────────────────
const required = (key: string): string => {
  const val = process.env[key];
  if (!val) {
    console.warn(`[Config] Warning: env var ${key} is not set`);
    return '';
  }
  return val;
};

const optional = (key: string, fallback: string): string =>
  process.env[key] ?? fallback;

// ── Exported config object ───────────────────────────────────
export const config = {
  env:  optional('NODE_ENV', 'development'),
  port: parseInt(optional('PORT', '8080'), 10),

  aws: {
    region:          optional('AWS_REGION', 'ap-south-1'),
    accessKeyId:     optional('AWS_ACCESS_KEY_ID', ''),
    secretAccessKey: optional('AWS_SECRET_ACCESS_KEY', ''),
    dynamoTable:     optional('DYNAMODB_TABLE', 'VespaLogics'),
    endpoint:        optional('DYNAMODB_ENDPOINT', ''),   // For local DynamoDB
  },

  auth: {
    jwtSecret:  optional('JWT_SECRET', 'vespalogix-dev-secret-2026'),
    jwtExpiry:  optional('JWT_EXPIRY', '24h'),
    apiKey:     optional('ESP32_API_KEY', 'vsp-esp32-key-abc123'),
    adminEmail: optional('ADMIN_EMAIL', 'admin@vespalogix.com'),
    adminPass:  optional('ADMIN_PASSWORD', 'Vespa@2026'),
  },

  mqtt: {
    brokerUrl: optional('MQTT_BROKER_URL', 'mqtt://localhost:1883'),
    clientId:  optional('MQTT_CLIENT_ID', 'vespalogix-api'),
    username:  optional('MQTT_USERNAME', ''),
    password:  optional('MQTT_PASSWORD', ''),
    topics: {
      data:    'vespalogix/robot/data',
      control: 'vespalogix/robot/control',
      alerts:  'vespalogix/alerts',
    },
  },

  cors: {
    origin: optional('CORS_ORIGIN', '*').split(','),
  },

  rateLimit: {
    windowMs: parseInt(optional('RATE_LIMIT_WINDOW_MS', '60000'), 10),
    max:      parseInt(optional('RATE_LIMIT_MAX', '100'), 10),
  },

  log: {
    level: optional('LOG_LEVEL', 'info'),
    dir:   optional('LOG_DIR', 'logs'),
  },
} as const;
