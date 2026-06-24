import { Navigate, Route, Routes } from 'react-router-dom';
import { PublicLayout } from '@/layouts/PublicLayout';
import { BorrowerLayout } from '@/layouts/BorrowerLayout';
import { OperationsLayout } from '@/layouts/OperationsLayout';
import { AdminLayout } from '@/layouts/AdminLayout';
import { ProtectedRoute } from '@/routes/ProtectedRoute';
import { PermissionGuard } from '@/routes/PermissionGuard';
import { LoginPage } from '@/features/auth/LoginPage';
import { RegisterPage } from '@/features/auth/RegisterPage';
import { BorrowerDashboardPage } from '@/features/borrower/BorrowerDashboardPage';
import { ApplyLoanPage } from '@/features/borrower/ApplyLoanPage';
import { LoanDetailsPage } from '@/features/borrower/LoanDetailsPage';
import { OperationsPage } from '@/features/operations/OperationsPage';
import { AdminDashboardPage } from '@/features/admin/AdminDashboardPage';
import { AdminBorrowersPage } from '@/features/admin/AdminBorrowersPage';
import { AdminOperationsPage } from '@/features/admin/AdminOperationsPage';
import { AdminUsersPage } from '@/features/admin/AdminUsersPage';
import { Permission } from '@/shared/rbac';
import { useAuth } from '@/hooks/usePermission';
import { getRoleHomePath } from '@/utils/roleRedirect';
import { Role } from '@/shared/rbac';

function HomeRedirect() {
  const { token, user } = useAuth();
  if (!token || !user) return <Navigate to="/login" replace />;
  return <Navigate to={getRoleHomePath(user.role as Role)} replace />;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />

      <Route element={<PublicLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route
          element={
            <PermissionGuard
              permissions={[
                Permission.BORROWER_PROFILE_READ,
              ]}
            />
          }
        >
          <Route element={<BorrowerLayout />}>
            <Route path="/borrower" element={<BorrowerDashboardPage />} />
            <Route path="/borrower/apply" element={<ApplyLoanPage />} />
            <Route path="/borrower/loans/:id" element={<LoanDetailsPage />} />
          </Route>
        </Route>

        <Route
          element={
            <PermissionGuard
              permissions={[
                Permission.SALES_VIEW,
                Permission.LOAN_APPROVE,
                Permission.LOAN_DISBURSE,
                Permission.PAYMENT_CREATE,
              ]}
            />
          }
        >
          <Route element={<OperationsLayout />}>
            <Route path="/operations" element={<OperationsPage />} />
          </Route>
        </Route>

        <Route
          element={<PermissionGuard permissions={[Permission.DASHBOARD_ADMIN]} />}
        >
          <Route element={<AdminLayout />}>
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin/borrowers" element={<AdminBorrowersPage />} />
            <Route path="/admin/operations" element={<AdminOperationsPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
