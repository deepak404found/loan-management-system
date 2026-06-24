import { useAppSelector } from '@/hooks/redux';
import { hasPermission } from '@/shared/rbac';
import type { Permission } from '@/shared/rbac';
import { Role } from '@/shared/rbac';

export function usePermission(permission: Permission): boolean {
  const role = useAppSelector((s) => s.auth.user?.role);
  if (!role) return false;
  return hasPermission(role as Role, permission);
}

export function useAuth() {
  return useAppSelector((s) => s.auth);
}
