import { Request, Response, NextFunction } from 'express';
import { Role, RoleSchema } from '../types';

export interface AuthenticatedRequest extends Request {
  role: Role;
}

/**
 * Simple header-based auth for demo purposes.
 * Production would use JWT / session / API key with proper verification.
 * Header: x-role: admin | ops | viewer
 */
export function requireRole(...allowed: Role[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const roleHeader = req.header('x-role');
    const parsed = RoleSchema.safeParse(roleHeader);

    if (!parsed.success) {
      res.status(401).json({ error: 'Missing or invalid role', code: 'UNAUTHORIZED' });
      return;
    }

    if (!allowed.includes(parsed.data)) {
      res.status(403).json({ error: 'Insufficient permissions', code: 'FORBIDDEN' });
      return;
    }

    (req as AuthenticatedRequest).role = parsed.data;
    next();
  };
}
