import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { errorResponse } from '../utils/response';
import { logger } from '../utils/logger';

// ── Validation result handler ────────────────────────────────
export function validateRequest(req: Request, res: Response, next: NextFunction): void {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(e => ({ field: e.type, message: e.msg })),
      meta: { timestamp: new Date().toISOString() },
    });
    return;
  }
  next();
}

// ── Global error handler ─────────────────────────────────────
export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  logger.error(`[ErrorHandler] ${req.method} ${req.path} — ${err.message}`, { stack: err.stack });

  const statusCode = (err as { statusCode?: number }).statusCode ?? 500;
  res.status(statusCode).json(errorResponse(
    err.message || 'Internal server error',
    process.env.NODE_ENV === 'development' ? err.stack : undefined
  ));
}

// ── 404 handler ──────────────────────────────────────────────
export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json(errorResponse(`Route not found: ${req.method} ${req.path}`));
}
