export enum Role {
  ADMIN = 'ADMIN',
  BORROWER = 'BORROWER',
  SALES = 'SALES',
  SANCTION = 'SANCTION',
  DISBURSEMENT = 'DISBURSEMENT',
  COLLECTION = 'COLLECTION',
}

export const Permission = {
  BORROWER_PROFILE_WRITE: 'borrower:profile:write',
  BORROWER_PROFILE_READ: 'borrower:profile:read',
  BORROWER_UPLOAD: 'borrower:upload',
  LOAN_CREATE: 'loan:create',
  LOAN_READ: 'loan:read',
  LOAN_APPROVE: 'loan:approve',
  LOAN_REJECT: 'loan:reject',
  LOAN_DISBURSE: 'loan:disburse',
  PAYMENT_CREATE: 'payment:create',
  PAYMENT_READ: 'payment:read',
  SALES_VIEW: 'sales:view',
  DASHBOARD_ADMIN: 'dashboard:admin',
  DASHBOARD_OPERATIONS: 'dashboard:operations',
  USER_READ: 'user:read',
  USER_CREATE: 'user:create',
  USER_UPDATE: 'user:update',
} as const;

export const EXECUTIVE_ROLES = [
  Role.SALES,
  Role.SANCTION,
  Role.DISBURSEMENT,
  Role.COLLECTION,
] as const;

export type Permission = (typeof Permission)[keyof typeof Permission];
