'use client';

import { ProtectedRoute } from '@/components/guards/ProtectedRoute';
import { PermissionGuard } from '@/components/guards/PermissionGuard';
import { AppShell } from '@/components/layouts/AppShell';
import { Permission } from '@/shared/rbac';

const navItems = [
  { label: 'Dashboard', path: '/admin/dashboard' },
  { label: 'Borrowers', path: '/admin/borrowers' },
  { label: 'Operations', path: '/admin/operations' },
  { label: 'Users', path: '/admin/users' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <PermissionGuard permissions={[Permission.DASHBOARD_ADMIN]}>
        <AppShell title="LMS - Admin" navItems={navItems}>
          {children}
        </AppShell>
      </PermissionGuard>
    </ProtectedRoute>
  );
}
