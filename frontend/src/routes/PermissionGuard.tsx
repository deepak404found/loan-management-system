import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/hooks/usePermission';
import { hasPermission } from '@/shared/rbac';
import type { Permission } from '@/shared/rbac';
import { Role } from '@/shared/rbac';
import { getRoleHomePath } from '@/utils/roleRedirect';

interface PermissionGuardProps {
  permissions: Permission[];
}

export function PermissionGuard({ permissions }: PermissionGuardProps) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const allowed = permissions.some((p) => hasPermission(user.role as Role, p));

  if (!allowed) {
    return <Navigate to={getRoleHomePath(user.role as Role)} replace />;
  }

  return <Outlet />;
}
