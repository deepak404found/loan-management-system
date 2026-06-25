'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FunnelStages, OPERATIONS_FUNNEL_STAGES } from '@/components/FunnelStages';
import { Table, type Column } from '@/components/ui/Table';
import { useGetOperationsDashboardQuery } from '@/services/api';
import { formatCurrency, formatCurrencyExact, formatDate } from '@/utils/format';
import { AppliedBadge, LoanStatusBadge } from '@/utils/loanStatusBadge';

export function AdminOperationsPage() {
  const [activeStage, setActiveStage] = useState(0);
  const { data, isLoading } = useGetOperationsDashboardQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const ops = (data?.data ?? {}) as Record<string, Record<string, unknown>>;

  const sales = ops.sales ?? {};
  const sanction = ops.sanction ?? {};
  const disbursement = ops.disbursement ?? {};
  const collection = ops.collection ?? {};

  const salesRows = (sales.borrowers as Array<Record<string, unknown>>) ?? [];
  const sanctionRows = (sanction.applications as Array<Record<string, unknown>>) ?? [];
  const disbursementRows = (disbursement.loans as Array<Record<string, unknown>>) ?? [];
  const collectionRows = (collection.loans as Array<Record<string, unknown>>) ?? [];

  const counts = [salesRows.length, sanctionRows.length, disbursementRows.length, collectionRows.length];

  const funnelStages = OPERATIONS_FUNNEL_STAGES.map((stage, index) => ({
    ...stage,
    count: counts[index],
    subtitle: index === 0 ? 'All borrowers' : undefined,
  }));

  const salesCols: Column<Record<string, unknown>>[] = [
    { key: 'name', header: 'Name' },
    { key: 'email', header: 'Email' },
    { key: 'registrationDate', header: 'Registered', render: (r) => formatDate(r.registrationDate as string) },
    { key: 'hasApplied', header: 'Applied', render: (r) => <AppliedBadge applied={!!r.hasApplied} /> },
  ];

  const sanctionCols: Column<Record<string, unknown>>[] = [
    { key: 'borrowerName', header: 'Borrower' },
    { key: 'loanAmount', header: 'Amount', render: (r) => formatCurrency(r.loanAmount as number) },
    { key: 'appliedDate', header: 'Applied', render: (r) => formatDate(r.appliedDate as string) },
  ];

  const disbursementCols: Column<Record<string, unknown>>[] = [
    { key: 'borrowerName', header: 'Borrower' },
    { key: 'loanAmount', header: 'Amount', render: (r) => formatCurrency(r.loanAmount as number) },
    {
      key: 'sanctionDate',
      header: 'Sanctioned',
      render: (r) => (r.sanctionDate ? formatDate(r.sanctionDate as string) : '—'),
    },
  ];

  const collectionCols: Column<Record<string, unknown>>[] = [
    { key: 'borrowerName', header: 'Borrower' },
    { key: 'loanAmount', header: 'Loan Amount', render: (r) => formatCurrency(r.loanAmount as number) },
    {
      key: 'outstandingAmount',
      header: 'Outstanding',
      render: (r) => formatCurrencyExact(r.outstandingAmount as number),
    },
    { key: 'paidAmount', header: 'Paid', render: (r) => formatCurrencyExact(r.paidAmount as number) },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <LoanStatusBadge status={String(r.status)} />,
    },
  ];

  const stageData = [
    {
      rows: salesRows,
      cols: salesCols,
      id: 'id',
      title: 'Sales',
      hint: 'All registered borrowers — lead registry, not a pending work queue.',
      empty: 'No borrowers registered yet.',
    },
    {
      rows: sanctionRows,
      cols: sanctionCols,
      id: 'loanId',
      title: 'Sanction',
      hint: 'Applications pending sanction review.',
      empty: 'No applications pending sanction.',
    },
    {
      rows: disbursementRows,
      cols: disbursementCols,
      id: 'loanId',
      title: 'Disbursement',
      hint: 'Sanctioned loans ready to be disbursed.',
      empty: 'No loans waiting for disbursement.',
    },
    {
      rows: collectionRows,
      cols: collectionCols,
      id: 'loanId',
      title: 'Collection',
      hint: 'Disbursed loans with outstanding balance.',
      empty: 'No active loans in collection.',
    },
  ];

  const current = stageData[activeStage];
  const collectionCards = collection.cards as { activeLoans?: number; outstandingAmount?: number } | undefined;

  return (
    <div>
      <h1 className="mb-2 text-2xl font-semibold text-slate-900">Admin Operations</h1>
      <p className="mb-6 text-sm text-slate-500">
        Counts and tables show the current work queue for each stage. View borrower lifecycle history on the{' '}
        <Link href="/admin/borrowers" className="font-medium text-blue-600 hover:underline">
          Borrowers
        </Link>{' '}
        page.
      </p>

      <FunnelStages stages={funnelStages} activeIndex={activeStage} onChange={setActiveStage} />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-slate-800">{current.title} Overview</h2>
        {activeStage === 3 && collectionCards && (
          <p className="text-sm text-slate-500">
            {collectionCards.activeLoans ?? 0} active · Outstanding{' '}
            {formatCurrencyExact(collectionCards.outstandingAmount ?? 0)}
          </p>
        )}
      </div>
      <p className="mb-3 text-sm text-slate-500">{current.hint}</p>

      <Table
        columns={current.cols}
        rows={current.rows}
        rowKey={(r) => r[current.id] as string}
        loading={isLoading}
        emptyMessage={current.empty}
      />
    </div>
  );
}
