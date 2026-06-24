import { Role } from '../constants/enums.js';
import { Permission } from './permissions.js';

export const RolePermissions: Record<Role, readonly (Permission | '*')[]> = {
  [Role.ADMIN]: ['*'],
  [Role.BORROWER]: [
    Permission.BORROWER_PROFILE_WRITE,
    Permission.BORROWER_PROFILE_READ,
    Permission.BORROWER_UPLOAD,
    Permission.LOAN_CREATE,
    Permission.LOAN_READ,
    Permission.PAYMENT_READ,
  ],
  [Role.SALES]: [Permission.SALES_VIEW, Permission.DASHBOARD_OPERATIONS],
  [Role.SANCTION]: [
    Permission.LOAN_APPROVE,
    Permission.LOAN_REJECT,
    Permission.LOAN_READ,
    Permission.DASHBOARD_OPERATIONS,
  ],
  [Role.DISBURSEMENT]: [
    Permission.LOAN_DISBURSE,
    Permission.LOAN_READ,
    Permission.DASHBOARD_OPERATIONS,
  ],
  [Role.COLLECTION]: [
    Permission.PAYMENT_CREATE,
    Permission.PAYMENT_READ,
    Permission.LOAN_READ,
    Permission.DASHBOARD_OPERATIONS,
  ],
};
