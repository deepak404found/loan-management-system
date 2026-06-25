'use client';

import { Fragment, useState } from 'react';
import { BORROWER_FUNNEL_STAGES, FunnelStages } from '@/components/FunnelStages';
import { useGetAdminDashboardQuery } from '@/services/api';
import {
  filterBorrowersByFunnelStage,
  getBorrowerLoanForFunnelStage,
  getBorrowerLoansForFunnelStage,
  getFunnelStageHint,
} from '@/utils/borrowerFunnel';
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

  return (
    <div>
      <h1 className="mb-2 text-2xl font-semibold text-slate-900">Admin Borrowers</h1>
      <p className="mb-6 text-sm text-slate-500">
        Funnel counts show how many loan applications reached each lifecycle stage. Click a stage to filter borrowers.
      </p>

      <FunnelStages stages={funnelStages} activeIndex={activeStage} onChange={setActiveStage} />

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-slate-800">{stageLabel} Borrowers</h2>
        <span className="text-sm text-slate-500">
          {filteredBorrowers.length} borrower{filteredBorrowers.length === 1 ? '' : 's'} shown
        </span>
      </div>
      <p className="mb-3 text-sm text-slate-500">{getFunnelStageHint(activeStage)}</p>

      <GroupedBorrowerTable
        borrowers={filteredBorrowers}
        activeStage={activeStage}
        loading={isLoading}
        emptyMessage={`No borrowers at the ${stageLabel.toLowerCase()} stage.`}
      />
    </div>
  );
}

function GroupedBorrowerTable({
  borrowers,
  activeStage,
  loading,
  emptyMessage,
}: {
  borrowers: Array<Record<string, unknown>>;
  activeStage: number;
  loading?: boolean;
  emptyMessage: string;
}) {
  const [expandedBorrowerIds, setExpandedBorrowerIds] = useState<Record<string, boolean>>({});

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Loading...
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50">
            <th className="w-10 px-2 py-3" aria-label="Expand borrower loans" />
            <th className="px-4 py-3 text-left font-medium text-slate-600">Name</th>
            <th className="px-4 py-3 text-left font-medium text-slate-600">Email</th>
            <th className="px-4 py-3 text-left font-medium text-slate-600">Salary</th>
            <th className="px-4 py-3 text-left font-medium text-slate-600">Employment</th>
            <th className="px-4 py-3 text-left font-medium text-slate-600">Applications</th>
            <th className="px-4 py-3 text-left font-medium text-slate-600">Loan Amount</th>
            <th className="px-4 py-3 text-left font-medium text-slate-600">Status</th>
            <th className="px-4 py-3 text-left font-medium text-slate-600">Created</th>
          </tr>
        </thead>
        <tbody>
          {borrowers.length === 0 ? (
            <tr>
              <td colSpan={9} className="px-4 py-8 text-center text-slate-500">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            borrowers.map((borrower) => {
              const borrowerId = String(borrower.id);
              const summaryLoan = getBorrowerLoanForFunnelStage(borrower, activeStage);
              const stageLoans = getBorrowerLoansForFunnelStage(borrower, activeStage);
              const showLoanGroup = activeStage > 0 && stageLoans.length > 0;
              const isExpanded = expandedBorrowerIds[borrowerId] === true;

              return (
                <Fragment key={borrowerId}>
                  <tr key={`${borrowerId}-summary`} className="border-b border-slate-100">
                    <td className="px-2 py-3 text-center">
                      {showLoanGroup ? (
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          aria-label={`${isExpanded ? 'Collapse' : 'Expand'} loan applications for ${String(borrower.name ?? 'borrower')}`}
                          onClick={() =>
                            setExpandedBorrowerIds((current) => ({
                              ...current,
                              [borrowerId]: !current[borrowerId],
                            }))
                          }
                          className="inline-flex size-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <span
                            aria-hidden="true"
                            className={`size-2.5 border-r-2 border-b-2 border-current ${
                              isExpanded ? '-translate-y-0.5 rotate-45' : 'translate-y-0.5 rotate-[-135deg]'
                            }`}
                          />
                        </button>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-slate-800">{String(borrower.name ?? '—')}</td>
                    <td className="px-4 py-3 text-slate-800">{String(borrower.email ?? '—')}</td>
                    <td className="px-4 py-3 text-slate-800">
                      {borrower.salary ? formatCurrency(borrower.salary as number) : '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-800">{String(borrower.employmentMode ?? '—')}</td>
                    <td className="px-4 py-3 text-slate-800">
                      {showLoanGroup ? `${stageLoans.length} loan${stageLoans.length === 1 ? '' : 's'}` : '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-800">
                      {summaryLoan?.amount ? formatCurrency(summaryLoan.amount as number) : '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-800">
                      {summaryLoan?.status ? (
                        <LoanStatusBadge status={String(summaryLoan.status)} />
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-800">{formatDate(borrower.createdAt as string)}</td>
                  </tr>
                  {showLoanGroup && isExpanded && (
                    <tr key={`${borrowerId}-loans`} className="border-b border-slate-100 bg-slate-50/60">
                      <td colSpan={9} className="px-4 py-3">
                        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                          <table className="min-w-full text-xs">
                            <thead>
                              <tr className="border-b border-slate-100 bg-slate-50 text-slate-500">
                                <th className="px-3 py-2 text-left font-medium">Loan ID</th>
                                <th className="px-3 py-2 text-left font-medium">Amount</th>
                                <th className="px-3 py-2 text-left font-medium">Tenure</th>
                                <th className="px-3 py-2 text-left font-medium">Interest</th>
                                <th className="px-3 py-2 text-left font-medium">Total Repayment</th>
                                <th className="px-3 py-2 text-left font-medium">Status</th>
                                <th className="px-3 py-2 text-left font-medium">Applied</th>
                              </tr>
                            </thead>
                            <tbody>
                              {stageLoans.map((loan) => (
                                <tr key={String(loan._id ?? loan.id)} className="border-b border-slate-100 last:border-0">
                                  <td className="px-3 py-2 font-medium text-blue-700">
                                    {String(loan._id ?? loan.id ?? '').slice(-8) || '—'}
                                  </td>
                                  <td className="px-3 py-2 text-slate-800">
                                    {loan.amount ? formatCurrency(loan.amount as number) : '—'}
                                  </td>
                                  <td className="px-3 py-2 text-slate-800">
                                    {loan.tenureDays ? `${loan.tenureDays} days` : '—'}
                                  </td>
                                  <td className="px-3 py-2 text-slate-800">
                                    {loan.interestAmount ? formatCurrency(loan.interestAmount as number) : '—'}
                                  </td>
                                  <td className="px-3 py-2 text-slate-800">
                                    {loan.totalRepayment ? formatCurrency(loan.totalRepayment as number) : '—'}
                                  </td>
                                  <td className="px-3 py-2">
                                    {loan.status ? <LoanStatusBadge status={String(loan.status)} /> : '—'}
                                  </td>
                                  <td className="px-3 py-2 text-slate-800">
                                    {loan.createdAt ? formatDate(loan.createdAt as string) : '—'}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
