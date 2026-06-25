'use client';

import Link from 'next/link';
import { Alert, Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Stepper } from '@/components/ui/Stepper';
import { Table, type Column } from '@/components/ui/Table';
import { useGetLoanQuery, useGetPaymentsQuery, useGetProfileQuery } from '@/services/api';
import { formatCurrency, formatCurrencyExact, formatDate } from '@/utils/format';
import { LoanStatusBadge } from '@/utils/loanStatusBadge';
import { getLoanJourneyStep, LOAN_JOURNEY_STEPS } from '@/utils/loanJourney';
import type { Payment } from '@/types';

export function LoanDetailsPage({ loanId }: { loanId: string }) {
  const { data: loanData, isLoading: loanLoading } = useGetLoanQuery(loanId, { skip: !loanId });
  const { data: paymentsData, isLoading: paymentsLoading } = useGetPaymentsQuery(loanId, { skip: !loanId });
  const { data: profileData } = useGetProfileQuery();

  const loan = loanData?.data;
  const payments = paymentsData?.data ?? [];
  const profile = profileData?.data;

  const paymentColumns: Column<Payment>[] = [
    { key: 'utrNumber', header: 'UTR' },
    { key: 'amount', header: 'Amount', render: (r) => formatCurrencyExact(r.amount) },
    { key: 'paymentDate', header: 'Date', render: (r) => formatDate(r.paymentDate) },
  ];

  if (loanLoading) return <p className="text-slate-500">Loading...</p>;
  if (!loan) return <p className="text-slate-500">Loan not found</p>;

  const journeyStep = getLoanJourneyStep(loan.status);
  const isRejected = loan.status === 'REJECTED';

  return (
    <div>
      <div className="mb-6">
        <Link href="/borrower">
          <Button variant="ghost" size="sm" className="mb-3 -ml-2 gap-1.5 px-2">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Back to My Loans
          </Button>
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Loan Details</h1>
            <p className="mt-1 text-sm text-slate-500">
              Loan ID: <span className="font-mono text-slate-700">{loan._id.slice(-8)}</span>
              {' · '}
              Applied {formatDate(loan.createdAt)}
            </p>
          </div>
          <LoanStatusBadge status={loan.status} />
        </div>
      </div>

      <Card className="mb-6">
        <h2 className="mb-1 text-lg font-semibold text-slate-800">Application Journey</h2>
        <p className="mb-4 text-sm text-slate-500">Progress for this loan application only.</p>
        {isRejected ? (
          <Alert variant="warning" className="mb-4">
            This application was rejected{loan.rejectionReason ? `: ${loan.rejectionReason}` : '.'}
          </Alert>
        ) : null}
        <Stepper steps={[...LOAN_JOURNEY_STEPS]} activeStep={journeyStep} />
      </Card>

      <Card className="mb-4">
        <h2 className="mb-2 text-lg font-semibold text-slate-800">Borrower Information</h2>
        <div className="space-y-1 text-sm text-slate-700">
          <p>Name: {profile?.fullName ?? '—'}</p>
          <p>PAN: {profile?.pan ?? '—'}</p>
          <p>Salary: {profile ? formatCurrency(profile.monthlySalary) : '—'}</p>
        </div>
      </Card>

      <Card className="mb-6">
        <h2 className="mb-2 text-lg font-semibold text-slate-800">Loan Information</h2>
        <div className="grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
          <p>Amount: {formatCurrency(loan.amount)}</p>
          <p>Interest: {formatCurrency(loan.interestAmount)}</p>
          <p>Total Repayment: {formatCurrency(loan.totalRepayment)}</p>
          <p>Tenure: {loan.tenureDays} days</p>
        </div>
      </Card>

      <h2 className="mb-3 text-lg font-semibold text-slate-800">Payment History</h2>
      <Table
        columns={paymentColumns}
        rows={payments}
        rowKey={(r) => r._id}
        loading={paymentsLoading}
        emptyMessage="No payments recorded"
      />
    </div>
  );
}
