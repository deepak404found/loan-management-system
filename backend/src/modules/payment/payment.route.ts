import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requirePermission } from '../../middleware/rbac.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { Permission } from '../../shared/rbac/permissions.js';
import { loanIdPaymentParamSchema, paymentSchema } from '../../validators/borrower.validator.js';
import { paymentController } from './payment.controller.js';

const router = Router();

router.post(
  '/',
  authenticate,
  requirePermission(Permission.PAYMENT_CREATE),
  validate(paymentSchema),
  paymentController.create.bind(paymentController),
);

router.get(
  '/:loanId',
  authenticate,
  requirePermission(Permission.PAYMENT_READ),
  validate(loanIdPaymentParamSchema, 'params'),
  paymentController.getByLoanId.bind(paymentController),
);

export default router;
