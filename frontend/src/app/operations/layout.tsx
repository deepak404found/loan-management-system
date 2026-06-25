'use client';

import { ProtectedRoute } from '@/components/guards/ProtectedRoute';
import { PermissionGuard } from '@/components/guards/PermissionGuard';
import { AppShell } from '@/components/layouts/AppShell';
import { Permission } from '@/shared/rbac';
import { useAuth } from '@/hooks/usePermission';
import { Role } from '@/shared/rbac';

const roleLabels: Record<string, string> = {
  [Role.SALES]: 'Sales',
  [Role.SANCTION]: 'Sanction',
  [Role.DISBURSEMENT]: 'Disbursement',
  [Role.COLLECTION]: 'Collection',
};

export default function OperationsLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const moduleLabel = user ? roleLabels[user.role] ?? 'Operations' : 'Operations';

  return (
    <ProtectedRoute>
      <PermissionGuard permissions={[Permission.DASHBOARD_OPERATIONS]}>
        <AppShell
          title={`LMS - ${moduleLabel}`}
          navItems={[{ label: `${moduleLabel} Dashboard`, path: '/operations' }]}
        >
          {children}
        </AppShell>
      </PermissionGuard>
    </ProtectedRoute>
  );
}
