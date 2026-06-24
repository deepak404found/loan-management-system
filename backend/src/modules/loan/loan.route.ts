import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requirePermission } from '../../middleware/rbac.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { Permission } from '../../shared/rbac/permissions.js';
import {
  loanApplicationSchema,
  loanIdParamSchema,
  rejectLoanSchema,
} from '../../validators/borrower.validator.js';
import { loanController } from './loan.controller.js';

const router = Router();

router.post(
  '/',
  authenticate,
  requirePermission(Permission.LOAN_CREATE),
  validate(loanApplicationSchema),
  loanController.create.bind(loanController),
);

router.get(
  '/',
  authenticate,
  requirePermission(Permission.LOAN_READ),
  loanController.list.bind(loanController),
);

router.get(
  '/:id',
  authenticate,
  requirePermission(Permission.LOAN_READ),
  validate(loanIdParamSchema, 'params'),
  loanController.getById.bind(loanController),
);

router.patch(
  '/:id/approve',
  authenticate,
  requirePermission(Permission.LOAN_APPROVE),
  validate(loanIdParamSchema, 'params'),
  loanController.approve.bind(loanController),
);

router.patch(
  '/:id/reject',
  authenticate,
  requirePermission(Permission.LOAN_REJECT),
  validate(loanIdParamSchema, 'params'),
  validate(rejectLoanSchema),
  loanController.reject.bind(loanController),
);

router.patch(
  '/:id/disburse',
  authenticate,
  requirePermission(Permission.LOAN_DISBURSE),
  validate(loanIdParamSchema, 'params'),
  loanController.disburse.bind(loanController),
);

export default router;
