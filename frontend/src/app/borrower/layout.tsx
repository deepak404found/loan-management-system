'use client';

import { ProtectedRoute } from '@/components/guards/ProtectedRoute';
import { PermissionGuard } from '@/components/guards/PermissionGuard';
import { AppShell } from '@/components/layouts/AppShell';
import { Permission } from '@/shared/rbac';

const navItems = [
  { label: 'Dashboard', path: '/borrower' },
  { label: 'Profile', path: '/borrower/profile' },
  { label: 'Apply Loan', path: '/borrower/apply' },
];

export default function BorrowerLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <PermissionGuard permissions={[Permission.BORROWER_PROFILE_READ, Permission.LOAN_READ]}>
        <AppShell title="LMS - Borrower" navItems={navItems}>
          {children}
        </AppShell>
      </PermissionGuard>
    </ProtectedRoute>
  );
}
