'use client';

import { Stepper } from '@/components/ui/Stepper';
import { Table, type Column } from '@/components/ui/Table';
import { useGetAdminDashboardQuery } from '@/services/api';
import { formatCurrency, formatDate } from '@/utils/format';

const funnelSteps = ['Registered', 'Applied', 'Sanctioned', 'Disbursed', 'Closed'];

export function AdminBorrowersPage() {
  const { data, isLoading } = useGetAdminDashboardQuery();
  const dashboard = data?.data as Record<string, unknown> | undefined;
  const funnel = (dashboard?.funnel ?? {}) as Record<string, number>;
  const borrowers = (dashboard?.borrowers ?? []) as Array<Record<string, unknown>>;

  const funnelValues = [
    funnel.registered ?? 0,
    funnel.applied ?? 0,
    funnel.sanctioned ?? 0,
    funnel.disbursed ?? 0,
    funnel.closed ?? 0,
  ];
  const activeStep = funnelValues.reduce((last, v, i) => (v > 0 ? i : last), 0);

  const columns: Column<Record<string, unknown>>[] = [
    { key: 'name', header: 'Name' },
    { key: 'email', header: 'Email' },
    { key: 'salary', header: 'Salary', render: (r) => (r.salary ? formatCurrency(r.salary as number) : '—') },
    { key: 'employmentMode', header: 'Employment' },
    { key: 'loanAmount', header: 'Loan Amount', render: (r) => (r.loanAmount ? formatCurrency(r.loanAmount as number) : '—') },
    { key: 'status', header: 'Status' },
    { key: 'createdAt', header: 'Created', render: (r) => formatDate(r.createdAt as string) },
  ];

  const stepsWithCounts = funnelSteps.map((label, i) => `${label} (${funnelValues[i]})`);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-slate-900">Admin Borrowers</h1>

      <h2 className="mb-3 text-lg font-semibold text-slate-800">Journey Funnel</h2>
      <Stepper steps={stepsWithCounts} activeStep={activeStep >= 0 ? activeStep : 0} />

      <h2 className="mb-3 text-lg font-semibold text-slate-800">Borrowers</h2>
      <Table columns={columns} rows={borrowers} rowKey={(r) => r.id as string} loading={isLoading} />
    </div>
  );
}
