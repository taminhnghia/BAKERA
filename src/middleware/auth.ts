import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '../lib/firebase-admin.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  activeRole?: string;
}

export const optionalAuth = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  const demoRoleHeader = req.headers['x-bakera-demo-role'];
  if (typeof demoRoleHeader === 'string' && process.env.NODE_ENV !== 'production') {
    req.activeRole = demoRoleHeader;
  }
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice('Bearer '.length).trim();
    if (token) {
      try {
        req.user = await adminAuth.verifyIdToken(token);
      } catch {
        // Invalid token treated as unauthenticated for optional public routes
      }
    }
  }
  next();
};

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Please sign in with Google to perform this action.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty bearer token.' });
    return;
  }

  try {
    req.user = await adminAuth.verifyIdToken(token);
    const demoRoleHeader = req.headers['x-bakera-demo-role'];
    if (typeof demoRoleHeader === 'string' && process.env.NODE_ENV !== 'production') {
      req.activeRole = demoRoleHeader;
    }
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid or expired session token.' });
  }
};
