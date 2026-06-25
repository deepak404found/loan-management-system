'use client';

import { Badge, Card } from '@/components/ui/Card';
import { Table, type Column } from '@/components/ui/Table';
import { useGetLoanQuery, useGetPaymentsQuery, useGetProfileQuery } from '@/services/api';
import { formatCurrency, formatDate } from '@/utils/format';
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
    { key: 'amount', header: 'Amount', render: (r) => formatCurrency(r.amount) },
    { key: 'paymentDate', header: 'Date', render: (r) => formatDate(r.paymentDate) },
  ];

  if (loanLoading) return <p className="text-slate-500">Loading...</p>;
  if (!loan) return <p className="text-slate-500">Loan not found</p>;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-slate-900">Loan Details</h1>

      <Card className="mb-4">
        <h2 className="mb-2 text-lg font-semibold text-slate-800">Borrower Information</h2>
        <div className="space-y-1 text-sm text-slate-700">
          <p>Name: {profile?.fullName ?? '—'}</p>
          <p>PAN: {profile?.pan ?? '—'}</p>
          <p>Salary: {profile ? formatCurrency(profile.monthlySalary) : '—'}</p>
        </div>
      </Card>

      <Card className="mb-4">
        <h2 className="mb-2 text-lg font-semibold text-slate-800">Loan Information</h2>
        <p>Amount: {formatCurrency(loan.amount)}</p>
        <p>Interest: {formatCurrency(loan.interestAmount)}</p>
        <p>Total Repayment: {formatCurrency(loan.totalRepayment)}</p>
        <p>Tenure: {loan.tenureDays} days</p>
        <div className="mt-2">
          <Badge color="blue">{loan.status}</Badge>
        </div>
        {loan.rejectionReason && (
          <p className="mt-2 text-sm text-red-600">Rejection Reason: {loan.rejectionReason}</p>
        )}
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
