'use client';

import Link from 'next/link';
import { Alert } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Stepper } from '@/components/ui/Stepper';
import { Table, type Column } from '@/components/ui/Table';
import { StatGrid } from '@/components/StatCard';
import { useGetLoansQuery, useGetProfileQuery } from '@/services/api';
import { formatCurrency, formatDate } from '@/utils/format';
import type { Loan } from '@/types';

const journeySteps = ['Personal Details', 'Salary Slip', 'Applied', 'Sanctioned', 'Disbursed', 'Closed'];

function getJourneyStep(
  profile: { isEligible?: boolean; salarySlipUrl?: string } | undefined,
  loans: Loan[],
): number {
  if (!profile) return 0;
  if (!profile.salarySlipUrl) return profile.isEligible ? 1 : 0;
  const latest = loans[0];
  if (!latest) return 1;
  switch (latest.status) {
    case 'APPLIED':
      return 2;
    case 'SANCTIONED':
      return 3;
    case 'DISBURSED':
      return 4;
    case 'CLOSED':
      return 5;
    default:
      return 2;
  }
}

export function BorrowerDashboardPage() {
  const { data: profileData, isLoading: profileLoading, isError: profileError } =
    useGetProfileQuery(undefined, { refetchOnMountOrArgChange: true });
  const { data: loansData, isLoading: loansLoading } = useGetLoansQuery();

  const loans = loansData?.data ?? [];
  const profile = profileError ? undefined : profileData?.data;
  const activeStep = getJourneyStep(profile, loans);

  const totalLoans = loans.length;
  const activeLoans = loans.filter((l) => ['APPLIED', 'SANCTIONED', 'DISBURSED'].includes(l.status)).length;
  const closedLoans = loans.filter((l) => l.status === 'CLOSED').length;

  const columns: Column<Loan>[] = [
    { key: '_id', header: 'Loan ID', render: (r) => r._id.slice(-8) },
    { key: 'amount', header: 'Amount', render: (r) => formatCurrency(r.amount) },
    { key: 'tenureDays', header: 'Tenure', render: (r) => `${r.tenureDays} days` },
    { key: 'interestAmount', header: 'Interest', render: (r) => formatCurrency(r.interestAmount) },
    { key: 'totalRepayment', header: 'Total Repayment', render: (r) => formatCurrency(r.totalRepayment) },
    { key: 'status', header: 'Status' },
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

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-slate-900">Borrower Dashboard</h1>
        <Link href="/borrower/apply">
          <Button>Apply Loan</Button>
        </Link>
      </div>

      <h2 className="mb-3 text-lg font-medium text-slate-800">Journey Tracker</h2>
      <Stepper steps={journeySteps} activeStep={activeStep} />

      <StatGrid
        loading={loansLoading}
        items={[
          { title: 'Total Loans', value: totalLoans },
          { title: 'Active Loans', value: activeLoans },
          { title: 'Closed Loans', value: closedLoans },
        ]}
      />

      {!profileLoading && !profile && (
        <Alert variant="info" className="mb-4">
          Complete your profile to apply for a loan.
        </Alert>
      )}
      {!profileLoading && profile && !profile.isEligible && (
        <Alert variant="warning" className="mb-4">
          {profile.breReason ?? 'You are not eligible to apply for a loan.'}
        </Alert>
      )}

      <h2 className="mb-3 text-lg font-medium text-slate-800">My Loans</h2>
      <Table columns={columns} rows={loans} rowKey={(r) => r._id} loading={loansLoading} />
    </div>
  );
}
