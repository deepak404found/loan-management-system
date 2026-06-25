'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/hooks/usePermission';
import { hasPermission } from '@/shared/rbac';
import type { Permission } from '@/shared/rbac';
import { Role } from '@/shared/rbac';
import { getRoleHomePath } from '@/utils/roleRedirect';

interface PermissionGuardProps {
  permissions: Permission[];
  children: React.ReactNode;
}

export function PermissionGuard({ permissions, children }: PermissionGuardProps) {
  const { user, hydrated } = useAuth();
  const router = useRouter();

  const allowed =
    user && permissions.some((p) => hasPermission(user.role as Role, p));

  useEffect(() => {
    if (!hydrated) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (!allowed) {
      router.replace(getRoleHomePath(user.role as Role));
    }
  }, [hydrated, user, allowed, router]);

  if (!hydrated || !user || !allowed) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-500">Loading...</div>
    );
  }

  return <>{children}</>;
}
