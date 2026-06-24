import { Box, Card, CardContent, Chip, Typography } from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { useParams } from 'react-router-dom';
import { useGetLoanQuery, useGetPaymentsQuery, useGetProfileQuery } from '@/services/api';
import { formatCurrency, formatDate } from '@/utils/format';

export function LoanDetailsPage() {
  const { id = '' } = useParams();
  const { data: loanData, isLoading: loanLoading } = useGetLoanQuery(id, { skip: !id });
  const { data: paymentsData, isLoading: paymentsLoading } = useGetPaymentsQuery(id, { skip: !id });
  const { data: profileData } = useGetProfileQuery();

  const loan = loanData?.data;
  const payments = paymentsData?.data ?? [];
  const profile = profileData?.data;

  const paymentColumns: GridColDef[] = [
    { field: 'utrNumber', headerName: 'UTR', flex: 1 },
    { field: 'amount', headerName: 'Amount', flex: 1, valueFormatter: (v) => formatCurrency(v as number) },
    { field: 'paymentDate', headerName: 'Date', flex: 1, valueFormatter: (v) => formatDate(v as string) },
  ];

  if (loanLoading) return <Typography>Loading...</Typography>;
  if (!loan) return <Typography>Loan not found</Typography>;

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Loan Details
      </Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Borrower Information
          </Typography>
          <Typography>Name: {profile?.fullName ?? '—'}</Typography>
          <Typography>PAN: {profile?.pan ?? '—'}</Typography>
          <Typography>Salary: {profile ? formatCurrency(profile.monthlySalary) : '—'}</Typography>
        </CardContent>
      </Card>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Loan Information
          </Typography>
          <Typography>Amount: {formatCurrency(loan.amount)}</Typography>
          <Typography>Interest: {formatCurrency(loan.interestAmount)}</Typography>
          <Typography>Total Repayment: {formatCurrency(loan.totalRepayment)}</Typography>
          <Typography>Tenure: {loan.tenureDays} days</Typography>
          <Box sx={{ mt: 1 }}>
            <Chip label={loan.status} color="primary" />
          </Box>
          {loan.rejectionReason && (
            <Typography color="error" sx={{ mt: 1 }}>
              Rejection Reason: {loan.rejectionReason}
            </Typography>
          )}
        </CardContent>
      </Card>

      <Typography variant="h6" gutterBottom>
        Payment History
      </Typography>
      <Box sx={{ height: 300, width: '100%' }}>
        <DataGrid
          rows={payments}
          columns={paymentColumns}
          loading={paymentsLoading}
          getRowId={(row) => row._id}
          pageSizeOptions={[5]}
          initialState={{ pagination: { paginationModel: { pageSize: 5 } } }}
        />
      </Box>
    </Box>
  );
}
