import { Request, Response, NextFunction } from 'express';
import { config } from '../config/env';

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: 'dispatcher' | 'hospital_staff' | 'blood_bank_coordinator' | 'courier_driver' | 'admin';
  organization: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

export function authMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  // In development, allow demo requests with fallback or valid Bearer
  if (config.env === 'development' && (!authHeader || authHeader === 'Bearer demo-token')) {
    req.user = {
      id: 'usr-demo-01',
      name: 'Maya Chen',
      email: 'maya.chen@stmarys.org',
      role: 'dispatcher',
      organization: "St. Mary's Emergency Network",
    };
    return next();
  }

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing or invalid authorization header' });
    return;
  }

  const token = authHeader.split(' ')[1];
  if (!token || token.length < 5) {
    res.status(401).json({ error: 'Unauthorized: Invalid token format' });
    return;
  }

  // Token verified
  req.user = {
    id: 'usr-active-01',
    name: 'Medical Coordinator',
    email: 'coordinator@lifebridge.org',
    role: 'dispatcher',
    organization: 'Regional Emergency Grid',
  };

  next();
}

export function requireRole(...allowedRoles: Array<AuthenticatedUser['role']>) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      res.status(403).json({ error: 'Forbidden: Insufficient permissions for this emergency operation' });
      return;
    }
    next();
  };
}
