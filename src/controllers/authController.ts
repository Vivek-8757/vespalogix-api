import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/config';
import { successResponse, errorResponse } from '../utils/response';
import { logger } from '../utils/logger';

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login and receive JWT
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:    { type: string, example: admin@vespalogix.com }
 *               password: { type: string, example: Vespa@2026 }
 *     responses:
 *       200: { description: Login successful }
 *       401: { description: Invalid credentials }
 */
export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password } = req.body;

    if (email !== config.auth.adminEmail || password !== config.auth.adminPass) {
      res.status(401).json(errorResponse('Invalid email or password'));
      return;
    }

    const payload = { userId: 'admin-001', email, role: 'admin' };
    const token = jwt.sign(payload, config.auth.jwtSecret, { expiresIn: config.auth.jwtExpiry } as jwt.SignOptions);

    logger.info(`[Auth] Login: ${email}`);
    res.json(successResponse('Login successful', { token, expiresIn: config.auth.jwtExpiry, user: payload }));
  } catch (err) {
    next(err);
  }
}

/**
 * @swagger
 * /api/auth/verify:
 *   get:
 *     tags: [Auth]
 *     summary: Verify JWT token
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Token valid }
 *       401: { description: Token invalid }
 */
export function verifyToken(req: Request, res: Response): void {
  res.json(successResponse('Token valid', { user: req.user }));
}
