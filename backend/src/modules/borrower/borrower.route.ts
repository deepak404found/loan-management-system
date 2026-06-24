import { Router } from 'express';
import { upload } from '../../config/multer.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requirePermission } from '../../middleware/rbac.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { Permission } from '../../shared/rbac/permissions.js';
import { borrowerProfileSchema } from '../../validators/borrower.validator.js';
import { borrowerController } from './borrower.controller.js';

const router = Router();

router.post(
  '/profile',
  authenticate,
  requirePermission(Permission.BORROWER_PROFILE_WRITE),
  validate(borrowerProfileSchema),
  borrowerController.createOrUpdateProfile.bind(borrowerController),
);

router.get(
  '/profile',
  authenticate,
  requirePermission(Permission.BORROWER_PROFILE_READ),
  borrowerController.getProfile.bind(borrowerController),
);

router.post(
  '/upload',
  authenticate,
  requirePermission(Permission.BORROWER_UPLOAD),
  upload.single('salarySlip'),
  borrowerController.uploadSalarySlip.bind(borrowerController),
);

export default router;
