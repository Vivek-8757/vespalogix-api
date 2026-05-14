import rateLimit from 'express-rate-limit';
import { config } from '../config/config';
import { errorResponse } from '../utils/response';

/** General API rate limiter */
export const rateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max:      config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders:   false,
  handler: (_req, res) => {
    res.status(429).json(errorResponse('Too many requests — please slow down'));
  },
});

/** Stricter limiter for auth endpoints */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 20,
  handler: (_req, res) => {
    res.status(429).json(errorResponse('Too many login attempts'));
  },
});

/** Relaxed limiter for ESP32 high-frequency data */
export const esp32RateLimiter = rateLimit({
  windowMs: 1000,  // 1 second
  max: 10,         // 10 payloads/second per IP
  handler: (_req, res) => {
    res.status(429).json(errorResponse('ESP32 rate limit exceeded'));
  },
});
