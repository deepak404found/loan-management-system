'use client';

import { useState } from 'react';
import { useAuth, usePermission } from '@/hooks/usePermission';
import { Permission, Role } from '@/shared/rbac';
import { StatGrid } from '@/components/StatCard';
import { Table, type Column } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Modal, ModalActions } from '@/components/ui/Modal';
import { apiBaseUrl } from '@/lib/api';
import {
  useApproveLoanMutation,
  useCreatePaymentMutation,
  useDisburseLoanMutation,
  useGetOperationsDashboardQuery,
  useGetPaymentsQuery,
  useRejectLoanMutation,
} from '@/services/api';
import { formatCurrency, formatCurrencyExact, formatDate } from '@/utils/format';

export function OperationsPage() {
  const { user } = useAuth();
  const role = user?.role as Role;
  const { data, isLoading, refetch } = useGetOperationsDashboardQuery();
  const dashboard = data?.data ?? {};

  const canApprove = usePermission(Permission.LOAN_APPROVE);
  const canDisburse = usePermission(Permission.LOAN_DISBURSE);
  const canCollect = usePermission(Permission.PAYMENT_CREATE);

  const [approveLoan] = useApproveLoanMutation();
  const [rejectLoan] = useRejectLoanMutation();
  const [disburseLoan] = useDisburseLoanMutation();
  const [createPayment] = useCreatePaymentMutation();

  const [rejectDialog, setRejectDialog] = useState<{ open: boolean; loanId: string }>({ open: false, loanId: '' });
  const [rejectReason, setRejectReason] = useState('');
  const [paymentDialog, setPaymentDialog] = useState<{ open: boolean; loanId: string }>({ open: false, loanId: '' });
  const [paymentForm, setPaymentForm] = useState({ utrNumber: '', amount: '', paymentDate: '' });
  const [paymentError, setPaymentError] = useState('');
  const [viewPaymentsLoanId, setViewPaymentsLoanId] = useState<string | null>(null);
  const [salarySlipUrl, setSalarySlipUrl] = useState<string | null>(null);

  const { data: paymentsData } = useGetPaymentsQuery(viewPaymentsLoanId ?? '', {
    skip: !viewPaymentsLoanId,
  });

  const handleApprove = async (loanId: string) => {
    await approveLoan(loanId);
    refetch();
  };

  const handleReject = async () => {
    await rejectLoan({ id: rejectDialog.loanId, rejectionReason: rejectReason });
    setRejectDialog({ open: false, loanId: '' });
    setRejectReason('');
    refetch();
  };

  const handleDisburse = async (loanId: string) => {
    await disburseLoan(loanId);
    refetch();
  };

  const handlePayment = async () => {
    setPaymentError('');
    try {
      await createPayment({
        loanId: paymentDialog.loanId,
        utrNumber: paymentForm.utrNumber,
        amount: Number(paymentForm.amount),
        paymentDate: paymentForm.paymentDate,
      }).unwrap();
      setPaymentDialog({ open: false, loanId: '' });
      setPaymentForm({ utrNumber: '', amount: '', paymentDate: '' });
      refetch();
    } catch (e) {
      setPaymentError((e as { data?: { message?: string } }).data?.message ?? 'Payment failed');
    }
  };

  const openPaymentDialog = (loanId: string, outstandingAmount?: number) => {
    setPaymentError('');
    setPaymentForm({
      utrNumber: '',
      amount: outstandingAmount != null ? String(outstandingAmount) : '',
      paymentDate: new Date().toISOString().split('T')[0],
    });
    setPaymentDialog({ open: true, loanId });
  };

  if (role === Role.SALES) {
    const sales = dashboard as { cards?: { totalLeads?: number; appliedLeads?: number }; borrowers?: Array<Record<string, unknown>> };
    const borrowers = sales.borrowers ?? [];
    const columns: Column<Record<string, unknown>>[] = [
      { key: 'name', header: 'Borrower Name' },
      { key: 'email', header: 'Email' },
      { key: 'registrationDate', header: 'Registration Date', render: (r) => formatDate(r.registrationDate as string) },
      { key: 'hasApplied', header: 'Has Applied', render: (r) => (r.hasApplied ? 'Yes' : 'No') },
    ];

    return (
      <div>
        <h1 className="mb-6 text-2xl font-semibold text-slate-900">Sales Dashboard</h1>
        <StatGrid
          loading={isLoading}
          items={[
            { title: 'Total Leads', value: sales.cards?.totalLeads ?? 0 },
            { title: 'Applied Leads', value: sales.cards?.appliedLeads ?? 0 },
          ]}
        />
        <Table columns={columns} rows={borrowers} rowKey={(r) => r.id as string} loading={isLoading} />
      </div>
    );
  }

  if (role === Role.SANCTION) {
    const sanction = dashboard as {
      cards?: { pendingApplications?: number; approved?: number; rejected?: number };
      applications?: Array<Record<string, unknown>>;
    };
    const applications = sanction.applications ?? [];
    const columns: Column<Record<string, unknown>>[] = [
      { key: 'borrowerName', header: 'Borrower' },
      { key: 'salary', header: 'Salary', render: (r) => formatCurrency(r.salary as number) },
      { key: 'loanAmount', header: 'Loan Amount', render: (r) => formatCurrency(r.loanAmount as number) },
      { key: 'tenure', header: 'Tenure' },
      { key: 'appliedDate', header: 'Applied Date', render: (r) => formatDate(r.appliedDate as string) },
      {
        key: 'actions',
        header: 'Actions',
        render: (r) => (
          <div className="flex flex-wrap gap-1">
            {!!r.salarySlipUrl && (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setSalarySlipUrl(`${apiBaseUrl}${r.salarySlipUrl}`)}
              >
                View Slip
              </Button>
            )}
            {canApprove && (
              <>
                <Button size="sm" variant="success" onClick={() => handleApprove(r.loanId as string)}>
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => setRejectDialog({ open: true, loanId: r.loanId as string })}
                >
                  Reject
                </Button>
              </>
            )}
          </div>
        ),
      },
    ];

    return (
      <div>
        <h1 className="mb-6 text-2xl font-semibold text-slate-900">Sanction Dashboard</h1>
        <StatGrid
          loading={isLoading}
          items={[
            { title: 'Pending', value: sanction.cards?.pendingApplications ?? 0 },
            { title: 'Approved', value: sanction.cards?.approved ?? 0 },
            { title: 'Rejected', value: sanction.cards?.rejected ?? 0 },
          ]}
        />
        <Table columns={columns} rows={applications} rowKey={(r) => r.loanId as string} loading={isLoading} />

        <Modal open={rejectDialog.open} onClose={() => setRejectDialog({ open: false, loanId: '' })} title="Reject Loan">
          <Input label="Rejection Reason" value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} />
          <ModalActions>
            <Button variant="secondary" onClick={() => setRejectDialog({ open: false, loanId: '' })}>Cancel</Button>
            <Button variant="danger" onClick={handleReject} disabled={!rejectReason}>Reject</Button>
          </ModalActions>
        </Modal>

        <Modal open={!!salarySlipUrl} onClose={() => setSalarySlipUrl(null)} title="Salary Slip" className="max-w-3xl">
          {salarySlipUrl?.endsWith('.pdf') ? (
            <iframe src={salarySlipUrl} title="Salary Slip" className="h-[500px] w-full" />
          ) : salarySlipUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={salarySlipUrl} alt="Salary Slip" className="max-w-full" />
          ) : null}
        </Modal>
      </div>
    );
  }

  if (role === Role.DISBURSEMENT) {
    const disbursement = dashboard as {
      cards?: { readyToDisburse?: number; disbursedToday?: number };
      loans?: Array<Record<string, unknown>>;
    };
    const loans = disbursement.loans ?? [];
    const columns: Column<Record<string, unknown>>[] = [
      { key: 'borrowerName', header: 'Borrower' },
      { key: 'loanAmount', header: 'Loan Amount', render: (r) => formatCurrency(r.loanAmount as number) },
      { key: 'totalRepayment', header: 'Total Repayment', render: (r) => formatCurrency(r.totalRepayment as number) },
      {
        key: 'sanctionDate',
        header: 'Sanction Date',
        render: (r) => (r.sanctionDate ? formatDate(r.sanctionDate as string) : '—'),
      },
      {
        key: 'actions',
        header: 'Actions',
        render: (r) =>
          canDisburse ? (
            <Button size="sm" onClick={() => handleDisburse(r.loanId as string)}>Mark Disbursed</Button>
          ) : null,
      },
    ];

    return (
      <div>
        <h1 className="mb-6 text-2xl font-semibold text-slate-900">Disbursement Dashboard</h1>
        <StatGrid
          loading={isLoading}
          items={[
            { title: 'Ready To Disburse', value: disbursement.cards?.readyToDisburse ?? 0 },
            { title: 'Disbursed Today', value: disbursement.cards?.disbursedToday ?? 0 },
          ]}
        />
        <Table columns={columns} rows={loans} rowKey={(r) => r.loanId as string} loading={isLoading} />
      </div>
    );
  }

  if (role === Role.COLLECTION) {
    const collection = dashboard as {
      cards?: { activeLoans?: number; outstandingAmount?: number };
      loans?: Array<Record<string, unknown>>;
    };
    const loans = collection.loans ?? [];
    const columns: Column<Record<string, unknown>>[] = [
      { key: 'borrowerName', header: 'Borrower' },
      { key: 'loanAmount', header: 'Loan Amount', render: (r) => formatCurrency(r.loanAmount as number) },
      { key: 'totalRepayment', header: 'Total Repayment', render: (r) => formatCurrency(r.totalRepayment as number) },
      { key: 'paidAmount', header: 'Paid', render: (r) => formatCurrencyExact(r.paidAmount as number) },
      { key: 'outstandingAmount', header: 'Outstanding', render: (r) => formatCurrencyExact(r.outstandingAmount as number) },
      {
        key: 'actions',
        header: 'Actions',
        render: (r) => (
          <div className="flex flex-wrap gap-1">
            {canCollect && (
              <Button
                size="sm"
                onClick={() => openPaymentDialog(r.loanId as string, r.outstandingAmount as number)}
              >
                Add Payment
              </Button>
            )}
            <Button size="sm" variant="secondary" onClick={() => setViewPaymentsLoanId(r.loanId as string)}>
              View Payments
            </Button>
          </div>
        ),
      },
    ];

    return (
      <div>
        <h1 className="mb-6 text-2xl font-semibold text-slate-900">Collection Dashboard</h1>
        <StatGrid
          loading={isLoading}
          items={[
            { title: 'Active Loans', value: collection.cards?.activeLoans ?? 0 },
            { title: 'Outstanding Amount', value: formatCurrencyExact(collection.cards?.outstandingAmount ?? 0) },
          ]}
        />
        <Table columns={columns} rows={loans} rowKey={(r) => r.loanId as string} loading={isLoading} />

        <Modal open={paymentDialog.open} onClose={() => setPaymentDialog({ open: false, loanId: '' })} title="Add Payment">
          {paymentError && <Alert className="mb-3">{paymentError}</Alert>}
          <div className="flex flex-col gap-3">
            <Input
              label="UTR Number"
              value={paymentForm.utrNumber}
              onChange={(e) => setPaymentForm({ ...paymentForm, utrNumber: e.target.value })}
            />
            <Input
              label="Amount"
              type="number"
              value={paymentForm.amount}
              onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
            />
            <Input
              label="Payment Date"
              type="date"
              value={paymentForm.paymentDate}
              onChange={(e) => setPaymentForm({ ...paymentForm, paymentDate: e.target.value })}
            />
          </div>
          <ModalActions>
            <Button variant="secondary" onClick={() => setPaymentDialog({ open: false, loanId: '' })}>Cancel</Button>
            <Button onClick={handlePayment}>Save</Button>
          </ModalActions>
        </Modal>

        <Modal open={!!viewPaymentsLoanId} onClose={() => setViewPaymentsLoanId(null)} title="Payment History">
          {(paymentsData?.data ?? []).length === 0 ? (
            <Alert variant="info">No payments recorded</Alert>
          ) : (
            <ul className="space-y-2 text-sm">
              {(paymentsData?.data ?? []).map((p) => (
                <li key={p._id}>
                  {p.utrNumber} - {formatCurrencyExact(p.amount)} - {formatDate(p.paymentDate)}
                </li>
              ))}
            </ul>
          )}
        </Modal>
      </div>
    );
  }

  return <p>Unknown role</p>;
}
