import { NextFunction, Response } from 'express';
import { ForbiddenError } from '../shared/errors/index.js';
import { hasPermission } from '../shared/rbac/hasPermission.js';
import { Permission } from '../shared/rbac/permissions.js';
import { AuthenticatedRequest } from '../shared/types/express.js';
import { Role } from '../shared/constants/enums.js';

export const requirePermission =
  (...required: Permission[]) =>
  (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    const role = req.user?.role as Role | undefined;
    if (!role || !required.every((p) => hasPermission(role, p))) {
      return next(new ForbiddenError('Insufficient permissions'));
    }
    next();
  };
