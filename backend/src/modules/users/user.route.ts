import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requirePermission } from '../../middleware/rbac.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { Permission } from '../../shared/rbac/permissions.js';
import {
  createStaffUserSchema,
  updateStaffUserSchema,
  userIdParamSchema,
} from '../../validators/user.validator.js';
import { userController } from './user.controller.js';

const router = Router();

router.get(
  '/',
  authenticate,
  requirePermission(Permission.USER_READ),
  userController.listStaff.bind(userController),
);

router.post(
  '/',
  authenticate,
  requirePermission(Permission.USER_CREATE),
  validate(createStaffUserSchema),
  userController.createStaff.bind(userController),
);

router.patch(
  '/:id',
  authenticate,
  requirePermission(Permission.USER_UPDATE),
  validate(userIdParamSchema, 'params'),
  validate(updateStaffUserSchema),
  userController.updateStaff.bind(userController),
);

export default router;
