import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/config';
import { JWTPayload } from '../models/types';
import { errorResponse } from '../utils/response';

// Extend Express Request to carry the decoded JWT payload
declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}

// ── JWT Bearer auth ──────────────────────────────────────────
export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json(errorResponse('Unauthorized — Bearer token required'));
    return;
  }

  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, config.auth.jwtSecret) as JWTPayload;
    req.user = payload;
    next();
  } catch (err) {
    res.status(401).json(errorResponse('Unauthorized — Invalid or expired token'));
  }
}

// ── ESP32 API-key auth ───────────────────────────────────────
export function esp32AuthMiddleware(req: Request, res: Response, next: NextFunction): void {
  const key = req.headers['x-api-key'];
  if (key !== config.auth.apiKey) {
    res.status(401).json(errorResponse('Unauthorized — Invalid ESP32 API key'));
    return;
  }
  next();
}

// ── Optional auth (continues even without token) ─────────────
export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    try {
      req.user = jwt.verify(authHeader.slice(7), config.auth.jwtSecret) as JWTPayload;
    } catch {
      // silently ignore
    }
  }
  next();
}
