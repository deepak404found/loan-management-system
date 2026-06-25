'use client';

import { useState } from 'react';
import { BORROWER_FUNNEL_STAGES, FunnelStages } from '@/components/FunnelStages';
import { Table, type Column } from '@/components/ui/Table';
import { useGetAdminDashboardQuery } from '@/services/api';
import { filterBorrowersByFunnelStage, getFunnelStageHint } from '@/utils/borrowerFunnel';
import { formatCurrency, formatDate } from '@/utils/format';
import { LoanStatusBadge } from '@/utils/loanStatusBadge';

export function AdminBorrowersPage() {
  const [activeStage, setActiveStage] = useState(0);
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

  const funnelStages = BORROWER_FUNNEL_STAGES.map((stage, index) => ({
    ...stage,
    count: funnelValues[index],
  }));

  const filteredBorrowers = filterBorrowersByFunnelStage(borrowers, activeStage);
  const stageLabel = BORROWER_FUNNEL_STAGES[activeStage]?.label ?? 'Borrowers';

  const columns: Column<Record<string, unknown>>[] = [
    { key: 'name', header: 'Name' },
    { key: 'email', header: 'Email' },
    { key: 'salary', header: 'Salary', render: (r) => (r.salary ? formatCurrency(r.salary as number) : '—') },
    { key: 'employmentMode', header: 'Employment' },
    { key: 'loanAmount', header: 'Loan Amount', render: (r) => (r.loanAmount ? formatCurrency(r.loanAmount as number) : '—') },
    { key: 'status', header: 'Status', render: (r) => (r.status ? <LoanStatusBadge status={String(r.status)} /> : <span className="text-slate-400">—</span>) },
    { key: 'createdAt', header: 'Created', render: (r) => formatDate(r.createdAt as string) },
  ];

  return (
    <div>
      <h1 className="mb-2 text-2xl font-semibold text-slate-900">Admin Borrowers</h1>
      <p className="mb-6 text-sm text-slate-500">
        Funnel counts show how many borrowers reached each lifecycle stage. Click a stage to filter the table.
      </p>

      <FunnelStages stages={funnelStages} activeIndex={activeStage} onChange={setActiveStage} />

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-slate-800">{stageLabel} Borrowers</h2>
        <span className="text-sm text-slate-500">{filteredBorrowers.length} shown</span>
      </div>
      <p className="mb-3 text-sm text-slate-500">{getFunnelStageHint(activeStage)}</p>

      <Table
        columns={columns}
        rows={filteredBorrowers}
        rowKey={(r) => r.id as string}
        loading={isLoading}
        emptyMessage={`No borrowers at the ${stageLabel.toLowerCase()} stage.`}
      />
    </div>
  );
}
