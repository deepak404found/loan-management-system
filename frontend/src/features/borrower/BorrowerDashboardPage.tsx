'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Alert } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Table, type Column } from '@/components/ui/Table';
import { StatGrid } from '@/components/StatCard';
import { useGetLoansQuery, useGetProfileQuery } from '@/services/api';
import { formatCurrency, formatDate } from '@/utils/format';
import { LoanStatusBadge } from '@/utils/loanStatusBadge';
import type { Loan } from '@/types';

type LoanFilter = 'all' | 'active' | 'closed' | 'rejected';

const ACTIVE_STATUSES = ['APPLIED', 'SANCTIONED', 'DISBURSED'];

export function BorrowerDashboardPage() {
  const [loanFilter, setLoanFilter] = useState<LoanFilter>('all');
  const { data: profileData, isLoading: profileLoading, isError: profileError } =
    useGetProfileQuery(undefined, { refetchOnMountOrArgChange: true });
  const { data: loansData, isLoading: loansLoading } = useGetLoansQuery();

  const loans = loansData?.data ?? [];
  const profile = profileError ? undefined : profileData?.data;

  const totalLoans = loans.length;
  const activeLoans = loans.filter((l) => ACTIVE_STATUSES.includes(l.status)).length;
  const closedLoans = loans.filter((l) => l.status === 'CLOSED').length;
  const rejectedLoans = loans.filter((l) => l.status === 'REJECTED').length;

  const filteredLoans = loans.filter((loan) => {
    if (loanFilter === 'active') return ACTIVE_STATUSES.includes(loan.status);
    if (loanFilter === 'closed') return loan.status === 'CLOSED';
    if (loanFilter === 'rejected') return loan.status === 'REJECTED';
    return true;
  });

  const columns: Column<Loan>[] = [
    { key: '_id', header: 'Loan ID', render: (r) => r._id.slice(-8) },
    { key: 'amount', header: 'Amount', render: (r) => formatCurrency(r.amount) },
    { key: 'tenureDays', header: 'Tenure', render: (r) => `${r.tenureDays} days` },
    { key: 'interestAmount', header: 'Interest', render: (r) => formatCurrency(r.interestAmount) },
    { key: 'totalRepayment', header: 'Total Repayment', render: (r) => formatCurrency(r.totalRepayment) },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <LoanStatusBadge status={r.status} />,
    },
    { key: 'createdAt', header: 'Applied Date', render: (r) => formatDate(r.createdAt) },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <Link href={`/borrower/loans/${r._id}`} className="text-sm font-medium text-blue-600 hover:underline">
          View Details
        </Link>
      ),
    },
  ];

  const emptyMessages: Record<LoanFilter, string> = {
    all: 'No loans yet.',
    active: 'No active loans.',
    closed: 'No closed loans.',
    rejected: 'No rejected loans.',
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-slate-900">Borrower Dashboard</h1>
        <Link href={profile?.salarySlipUrl ? '/borrower/apply' : '/borrower/profile'}>
          <Button>{profile?.salarySlipUrl ? 'Apply Loan' : 'Complete Profile'}</Button>
        </Link>
      </div>

      <StatGrid
        loading={loansLoading}
        items={[
          { title: 'Total Loans', value: totalLoans, onClick: () => setLoanFilter('all'), active: loanFilter === 'all' },
          {
            title: 'Active Loans',
            value: activeLoans,
            onClick: () => setLoanFilter('active'),
            active: loanFilter === 'active',
          },
          {
            title: 'Closed Loans',
            value: closedLoans,
            onClick: () => setLoanFilter('closed'),
            active: loanFilter === 'closed',
          },
          {
            title: 'Rejected',
            value: rejectedLoans,
            onClick: () => setLoanFilter('rejected'),
            active: loanFilter === 'rejected',
          },
        ]}
      />

      {!profileLoading && !profile && (
        <Alert variant="info" className="mb-4">
          <Link href="/borrower/profile" className="font-medium text-blue-600 hover:underline">
            Complete your profile
          </Link>{' '}
          to apply for a loan.
        </Alert>
      )}
      {!profileLoading && profile && !profile.isEligible && (
        <Alert variant="warning" className="mb-4">
          {profile.breReason ?? 'You are not eligible to apply for a loan.'}
        </Alert>
      )}
      {!profileLoading && profile?.isEligible && !profile.salarySlipUrl && (
        <Alert variant="info" className="mb-4">
          <Link href="/borrower/profile" className="font-medium text-blue-600 hover:underline">
            Upload your salary slip
          </Link>{' '}
          to apply for a loan.
        </Alert>
      )}

      <h2 className="mb-3 text-lg font-semibold text-slate-800">My Loans</h2>
      <p className="mb-3 text-sm text-slate-500">
        Open a loan to view its application journey and payment history.
      </p>
      <Table
        columns={columns}
        rows={filteredLoans}
        rowKey={(r) => r._id}
        loading={loansLoading}
        emptyMessage={emptyMessages[loanFilter]}
      />
    </div>
  );
}
