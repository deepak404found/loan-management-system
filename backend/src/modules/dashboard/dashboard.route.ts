import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requirePermission } from '../../middleware/rbac.middleware.js';
import { Permission } from '../../shared/rbac/permissions.js';
import { dashboardController } from './dashboard.controller.js';

const router = Router();

router.get(
  '/admin',
  authenticate,
  requirePermission(Permission.DASHBOARD_ADMIN),
  dashboardController.getAdmin.bind(dashboardController),
);

router.get(
  '/operations',
  authenticate,
  requirePermission(Permission.DASHBOARD_OPERATIONS),
  dashboardController.getOperations.bind(dashboardController),
);

export default router;
