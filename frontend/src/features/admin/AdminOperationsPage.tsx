'use client';

import { useState } from 'react';
import { FunnelStages, OPERATIONS_FUNNEL_STAGES } from '@/components/FunnelStages';
import { Alert, Badge } from '@/components/ui/Card';
import { Table, type Column } from '@/components/ui/Table';
import { useGetOperationsDashboardQuery } from '@/services/api';
import { formatCurrency, formatDate } from '@/utils/format';

export function AdminOperationsPage() {
  const [activeStage, setActiveStage] = useState(0);
  const { data, isLoading } = useGetOperationsDashboardQuery();
  const ops = (data?.data ?? {}) as Record<string, Record<string, unknown>>;

  const sales = ops.sales ?? {};
  const sanction = ops.sanction ?? {};
  const disbursement = ops.disbursement ?? {};
  const collection = ops.collection ?? {};
  const pipelineCounts = (ops.pipelineCounts ?? {}) as Record<string, number>;

  const counts = [
    pipelineCounts.sales ?? (sales.borrowers as unknown[])?.length ?? 0,
    pipelineCounts.sanction ?? (sanction.applications as unknown[])?.length ?? 0,
    pipelineCounts.disbursement ?? (disbursement.loans as unknown[])?.length ?? 0,
    pipelineCounts.collection ?? (collection.loans as unknown[])?.length ?? 0,
  ];

  const funnelStages = OPERATIONS_FUNNEL_STAGES.map((stage, index) => ({
    ...stage,
    count: counts[index],
  }));

  const salesRows = (sales.borrowers as Array<Record<string, unknown>>) ?? [];
  const sanctionRows = (sanction.applications as Array<Record<string, unknown>>) ?? [];
  const disbursementRows = (disbursement.loans as Array<Record<string, unknown>>) ?? [];
  const collectionRows = (collection.loans as Array<Record<string, unknown>>) ?? [];

  const salesCols: Column<Record<string, unknown>>[] = [
    { key: 'name', header: 'Name' },
    { key: 'email', header: 'Email' },
    { key: 'registrationDate', header: 'Registered', render: (r) => formatDate(r.registrationDate as string) },
    { key: 'hasApplied', header: 'Applied', render: (r) => (r.hasApplied ? 'Yes' : 'No') },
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
    { key: 'outstandingAmount', header: 'Outstanding', render: (r) => formatCurrency(r.outstandingAmount as number) },
    { key: 'paidAmount', header: 'Paid', render: (r) => formatCurrency(r.paidAmount as number) },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <Badge color={r.status === 'CLOSED' ? 'green' : 'blue'}>{String(r.status)}</Badge>
      ),
    },
  ];

  const stageData = [
    {
      rows: salesRows,
      cols: salesCols,
      id: 'id',
      title: 'Sales',
      hint: 'All registered borrowers and leads.',
      empty: 'No borrowers registered yet.',
    },
    {
      rows: sanctionRows,
      cols: sanctionCols,
      id: 'loanId',
      title: 'Sanction',
      hint: 'Pending applications awaiting sanction review.',
      empty: 'No applications pending sanction. Count shows loans that passed through this stage.',
    },
    {
      rows: disbursementRows,
      cols: disbursementCols,
      id: 'loanId',
      title: 'Disbursement',
      hint: 'Sanctioned loans ready to be disbursed.',
      empty: 'No loans waiting for disbursement. Count shows loans that reached disbursement.',
    },
    {
      rows: collectionRows,
      cols: collectionCols,
      id: 'loanId',
      title: 'Collection',
      hint: 'Disbursed loans pending or completed collection.',
      empty: 'No loans in collection pipeline.',
    },
  ];

  const current = stageData[activeStage];
  const collectionCards = collection.cards as { activeLoans?: number; outstandingAmount?: number } | undefined;

  return (
    <div>
      <h1 className="mb-2 text-2xl font-semibold text-slate-900">Admin Operations</h1>
      <p className="mb-6 text-sm text-slate-500">
        Funnel counts show loans that reached each stage. Tables show the current work queue.
      </p>

      <FunnelStages stages={funnelStages} activeIndex={activeStage} onChange={setActiveStage} />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-slate-800">{current.title} Overview</h2>
        {activeStage === 3 && collectionCards && (
          <p className="text-sm text-slate-500">
            {collectionCards.activeLoans ?? 0} active · Outstanding{' '}
            {formatCurrency(collectionCards.outstandingAmount ?? 0)}
          </p>
        )}
      </div>
      <p className="mb-3 text-sm text-slate-500">{current.hint}</p>

      {activeStage === 3 && collectionCards?.activeLoans === 0 && collectionRows.length > 0 && (
        <Alert variant="info" className="mb-4">
          All loans in collection have been fully repaid. Completed loans are shown below.
        </Alert>
      )}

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
