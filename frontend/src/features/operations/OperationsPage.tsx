import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { useState } from 'react';
import { useAuth } from '@/hooks/usePermission';
import { usePermission } from '@/hooks/usePermission';
import { Permission, Role } from '@/shared/rbac';
import { StatGrid } from '@/components/StatCard';
import {
  useApproveLoanMutation,
  useCreatePaymentMutation,
  useDisburseLoanMutation,
  useGetOperationsDashboardQuery,
  useGetPaymentsQuery,
  useRejectLoanMutation,
} from '@/services/api';
import { formatCurrency, formatDate } from '@/utils/format';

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
    await createPayment({
      loanId: paymentDialog.loanId,
      utrNumber: paymentForm.utrNumber,
      amount: Number(paymentForm.amount),
      paymentDate: paymentForm.paymentDate,
    });
    setPaymentDialog({ open: false, loanId: '' });
    setPaymentForm({ utrNumber: '', amount: '', paymentDate: '' });
    refetch();
  };

  if (role === Role.SALES) {
    const sales = dashboard as { cards?: { totalLeads?: number; appliedLeads?: number }; borrowers?: Array<Record<string, unknown>> };
    const borrowers = sales.borrowers ?? [];
    const columns: GridColDef[] = [
      { field: 'name', headerName: 'Borrower Name', flex: 1 },
      { field: 'email', headerName: 'Email', flex: 1 },
      { field: 'registrationDate', headerName: 'Registration Date', flex: 1, valueFormatter: (v) => formatDate(v as string) },
      { field: 'hasApplied', headerName: 'Has Applied', flex: 1, valueFormatter: (v) => (v ? 'Yes' : 'No') },
    ];

    return (
      <Box>
        <Typography variant="h4" gutterBottom>Sales Dashboard</Typography>
        <StatGrid
          loading={isLoading}
          items={[
            { title: 'Total Leads', value: sales.cards?.totalLeads ?? 0 },
            { title: 'Applied Leads', value: sales.cards?.appliedLeads ?? 0 },
          ]}
        />
        <Box sx={{ height: 400 }}>
          <DataGrid rows={borrowers} columns={columns} getRowId={(r) => r.id as string} loading={isLoading} />
        </Box>
      </Box>
    );
  }

  if (role === Role.SANCTION) {
    const sanction = dashboard as {
      cards?: { pendingApplications?: number; approved?: number; rejected?: number };
      applications?: Array<Record<string, unknown>>;
    };
    const applications = sanction.applications ?? [];
    const columns: GridColDef[] = [
      { field: 'borrowerName', headerName: 'Borrower', flex: 1 },
      { field: 'salary', headerName: 'Salary', flex: 1, valueFormatter: (v) => formatCurrency(v as number) },
      { field: 'loanAmount', headerName: 'Loan Amount', flex: 1, valueFormatter: (v) => formatCurrency(v as number) },
      { field: 'tenure', headerName: 'Tenure', flex: 1 },
      { field: 'appliedDate', headerName: 'Applied Date', flex: 1, valueFormatter: (v) => formatDate(v as string) },
      {
        field: 'actions',
        headerName: 'Actions',
        flex: 2,
        sortable: false,
        renderCell: (params) => (
          <Box sx={{ display: 'flex', gap: 1 }}>
            {params.row.salarySlipUrl && (
              <Button size="small" onClick={() => setSalarySlipUrl(`${import.meta.env.VITE_API_BASE_URL}${params.row.salarySlipUrl}`)}>
                View Slip
              </Button>
            )}
            {canApprove && (
              <>
                <Button size="small" color="success" onClick={() => handleApprove(params.row.loanId as string)}>Approve</Button>
                <Button size="small" color="error" onClick={() => setRejectDialog({ open: true, loanId: params.row.loanId as string })}>Reject</Button>
              </>
            )}
          </Box>
        ),
      },
    ];

    return (
      <Box>
        <Typography variant="h4" gutterBottom>Sanction Dashboard</Typography>
        <StatGrid
          loading={isLoading}
          items={[
            { title: 'Pending', value: sanction.cards?.pendingApplications ?? 0 },
            { title: 'Approved', value: sanction.cards?.approved ?? 0 },
            { title: 'Rejected', value: sanction.cards?.rejected ?? 0 },
          ]}
        />
        <Box sx={{ height: 400 }}>
          <DataGrid rows={applications} columns={columns} getRowId={(r) => r.loanId as string} loading={isLoading} />
        </Box>
        <Dialog open={rejectDialog.open} onClose={() => setRejectDialog({ open: false, loanId: '' })}>
          <DialogTitle>Reject Loan</DialogTitle>
          <DialogContent>
            <TextField fullWidth label="Rejection Reason" value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} sx={{ mt: 1 }} />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setRejectDialog({ open: false, loanId: '' })}>Cancel</Button>
            <Button onClick={handleReject} color="error" disabled={!rejectReason}>Reject</Button>
          </DialogActions>
        </Dialog>
        <Dialog open={!!salarySlipUrl} onClose={() => setSalarySlipUrl(null)} maxWidth="md" fullWidth>
          <DialogTitle>Salary Slip</DialogTitle>
          <DialogContent>
            {salarySlipUrl?.endsWith('.pdf') ? (
              <iframe src={salarySlipUrl} title="Salary Slip" style={{ width: '100%', height: 500 }} />
            ) : salarySlipUrl ? (
              <img src={salarySlipUrl} alt="Salary Slip" style={{ maxWidth: '100%' }} />
            ) : null}
          </DialogContent>
        </Dialog>
      </Box>
    );
  }

  if (role === Role.DISBURSEMENT) {
    const disbursement = dashboard as {
      cards?: { readyToDisburse?: number; disbursedToday?: number };
      loans?: Array<Record<string, unknown>>;
    };
    const loans = disbursement.loans ?? [];
    const columns: GridColDef[] = [
      { field: 'borrowerName', headerName: 'Borrower', flex: 1 },
      { field: 'loanAmount', headerName: 'Loan Amount', flex: 1, valueFormatter: (v) => formatCurrency(v as number) },
      { field: 'totalRepayment', headerName: 'Total Repayment', flex: 1, valueFormatter: (v) => formatCurrency(v as number) },
      { field: 'sanctionDate', headerName: 'Sanction Date', flex: 1, valueFormatter: (v) => (v ? formatDate(v as string) : '—') },
      {
        field: 'actions',
        headerName: 'Actions',
        flex: 1,
        renderCell: (params) =>
          canDisburse ? (
            <Button size="small" onClick={() => handleDisburse(params.row.loanId as string)}>Mark Disbursed</Button>
          ) : null,
      },
    ];

    return (
      <Box>
        <Typography variant="h4" gutterBottom>Disbursement Dashboard</Typography>
        <StatGrid
          loading={isLoading}
          items={[
            { title: 'Ready To Disburse', value: disbursement.cards?.readyToDisburse ?? 0 },
            { title: 'Disbursed Today', value: disbursement.cards?.disbursedToday ?? 0 },
          ]}
        />
        <Box sx={{ height: 400 }}>
          <DataGrid rows={loans} columns={columns} getRowId={(r) => r.loanId as string} loading={isLoading} />
        </Box>
      </Box>
    );
  }

  if (role === Role.COLLECTION) {
    const collection = dashboard as {
      cards?: { activeLoans?: number; outstandingAmount?: number };
      loans?: Array<Record<string, unknown>>;
    };
    const loans = collection.loans ?? [];
    const columns: GridColDef[] = [
      { field: 'borrowerName', headerName: 'Borrower', flex: 1 },
      { field: 'loanAmount', headerName: 'Loan Amount', flex: 1, valueFormatter: (v) => formatCurrency(v as number) },
      { field: 'totalRepayment', headerName: 'Total Repayment', flex: 1, valueFormatter: (v) => formatCurrency(v as number) },
      { field: 'paidAmount', headerName: 'Paid', flex: 1, valueFormatter: (v) => formatCurrency(v as number) },
      { field: 'outstandingAmount', headerName: 'Outstanding', flex: 1, valueFormatter: (v) => formatCurrency(v as number) },
      {
        field: 'actions',
        headerName: 'Actions',
        flex: 2,
        renderCell: (params) => (
          <Box sx={{ display: 'flex', gap: 1 }}>
            {canCollect && (
              <Button size="small" onClick={() => setPaymentDialog({ open: true, loanId: params.row.loanId as string })}>Add Payment</Button>
            )}
            <Button size="small" onClick={() => setViewPaymentsLoanId(params.row.loanId as string)}>View Payments</Button>
          </Box>
        ),
      },
    ];

    return (
      <Box>
        <Typography variant="h4" gutterBottom>Collection Dashboard</Typography>
        <StatGrid
          loading={isLoading}
          items={[
            { title: 'Active Loans', value: collection.cards?.activeLoans ?? 0 },
            { title: 'Outstanding Amount', value: formatCurrency(collection.cards?.outstandingAmount ?? 0) },
          ]}
        />
        <Box sx={{ height: 400 }}>
          <DataGrid rows={loans} columns={columns} getRowId={(r) => r.loanId as string} loading={isLoading} />
        </Box>
        <Dialog open={paymentDialog.open} onClose={() => setPaymentDialog({ open: false, loanId: '' })}>
          <DialogTitle>Add Payment</DialogTitle>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField label="UTR Number" value={paymentForm.utrNumber} onChange={(e) => setPaymentForm({ ...paymentForm, utrNumber: e.target.value })} />
            <TextField label="Amount" type="number" value={paymentForm.amount} onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })} />
            <TextField label="Payment Date" type="date" slotProps={{ inputLabel: { shrink: true } }} value={paymentForm.paymentDate} onChange={(e) => setPaymentForm({ ...paymentForm, paymentDate: e.target.value })} />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setPaymentDialog({ open: false, loanId: '' })}>Cancel</Button>
            <Button onClick={handlePayment} variant="contained">Save</Button>
          </DialogActions>
        </Dialog>
        <Dialog open={!!viewPaymentsLoanId} onClose={() => setViewPaymentsLoanId(null)}>
          <DialogTitle>Payment History</DialogTitle>
          <DialogContent>
            {(paymentsData?.data ?? []).length === 0 ? (
              <Alert severity="info">No payments recorded</Alert>
            ) : (
              (paymentsData?.data ?? []).map((p) => (
                <Typography key={p._id}>
                  {p.utrNumber} - {formatCurrency(p.amount)} - {formatDate(p.paymentDate)}
                </Typography>
              ))
            )}
          </DialogContent>
        </Dialog>
      </Box>
    );
  }

  return <Typography>Unknown role</Typography>;
}
