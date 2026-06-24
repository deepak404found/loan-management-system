import { NextFunction, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { UnauthorizedError } from '../shared/errors/index.js';
import { AuthenticatedRequest, AuthUser } from '../shared/types/express.js';
import { Role } from '../shared/constants/enums.js';

interface JwtPayload {
  id: string;
  email: string;
  name: string;
  role: Role;
  userType: string;
}

export function authenticate(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return next(new UnauthorizedError());
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    req.user = decoded as AuthUser;
    next();
  } catch {
    next(new UnauthorizedError('Invalid or expired token'));
  }
}
