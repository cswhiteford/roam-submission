import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import type { AuthedRequestUser } from '../types.js';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthedRequestUser;
    }
  }
}

export function signToken(user: AuthedRequestUser): string {
  return jwt.sign(user, JWT_SECRET, { expiresIn: '7d' });
}

/** Requires a valid token; rejects the request if missing/invalid. */
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing or malformed Authorization header' });
    return;
  }
  try {
    const token = header.slice('Bearer '.length);
    req.user = jwt.verify(token, JWT_SECRET) as AuthedRequestUser;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

/** Attaches user if a valid token is present, but does not reject otherwise. */
export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) {
    try {
      const token = header.slice('Bearer '.length);
      req.user = jwt.verify(token, JWT_SECRET) as AuthedRequestUser;
    } catch {
      // Ignore invalid tokens on optional routes; treat as anonymous.
    }
  }
  next();
}
