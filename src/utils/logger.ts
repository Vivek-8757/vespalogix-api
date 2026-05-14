import winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import path from 'path';
import { config } from '../config/config';

const { combine, timestamp, printf, colorize, errors, json } = winston.format;

// ── Custom log line format (console) ────────────────────────
const consoleFormat = printf(({ level, message, timestamp: ts, stack }) => {
  return `${ts} [${level}]: ${stack || message}`;
});

// ── Rotating file transport factory ─────────────────────────
const makeRotatingFile = (level: string, filename: string) =>
  new DailyRotateFile({
    level,
    filename: path.join(config.log.dir, filename),
    datePattern: 'YYYY-MM-DD',
    zippedArchive: true,
    maxSize: '20m',
    maxFiles: '30d',
    format: combine(timestamp(), errors({ stack: true }), json()),
  });

// ── Logger instance ──────────────────────────────────────────
export const logger = winston.createLogger({
  level: config.log.level,
  defaultMeta: { service: 'vespalogix-api' },
  transports: [
    // Console
    new winston.transports.Console({
      format: combine(
        colorize({ all: true }),
        timestamp({ format: 'HH:mm:ss' }),
        errors({ stack: true }),
        consoleFormat
      ),
    }),
    // Combined log (all levels)
    makeRotatingFile('info',  '%DATE%-combined.log'),
    // Error log (errors only)
    makeRotatingFile('error', '%DATE%-error.log'),
  ],
  exceptionHandlers: [
    makeRotatingFile('error', '%DATE%-exceptions.log'),
  ],
  rejectionHandlers: [
    makeRotatingFile('error', '%DATE%-rejections.log'),
  ],
});

// ── Stream for morgan HTTP request logging ───────────────────
export const httpLogStream = {
  write: (message: string) => logger.http(message.trim()),
};
