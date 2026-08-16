import { Request, Response, NextFunction } from 'express';
import { config } from '../config/env';

const requestCounts = new Map<string, { count: number; resetTime: number }>();

export function rateLimitMiddleware(req: Request, res: Response, next: NextFunction): void {
  const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
  const now = Date.now();
  let record = requestCounts.get(ip);

  if (!record || now > record.resetTime) {
    record = {
      count: 1,
      resetTime: now + config.rateLimitWindowMs,
    };
    requestCounts.set(ip, record);
    return next();
  }

  record.count += 1;
  if (record.count > config.rateLimitMax) {
    res.status(429).json({
      error: 'Too Many Requests',
      message: 'Emergency coordination rate limit exceeded. Please throttle API requests.',
      retryAfterSeconds: Math.ceil((record.resetTime - now) / 1000),
    });
    return;
  }

  next();
}
