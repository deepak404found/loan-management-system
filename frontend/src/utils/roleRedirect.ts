import { Role } from '@/shared/rbac';

export function getRoleHomePath(role: Role): string {
  switch (role) {
    case Role.BORROWER:
      return '/borrower';
    case Role.ADMIN:
      return '/admin/dashboard';
    case Role.SALES:
    case Role.SANCTION:
    case Role.DISBURSEMENT:
    case Role.COLLECTION:
      return '/operations';
    default:
      return '/login';
  }
}
