import { Box, Step, StepLabel, Stepper, Typography } from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { useGetAdminDashboardQuery } from '@/services/api';
import { formatCurrency, formatDate } from '@/utils/format';

const funnelSteps = ['Registered', 'Applied', 'Sanctioned', 'Disbursed', 'Closed'];

export function AdminBorrowersPage() {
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
  const activeStep = funnelValues.reduce((last, v, i) => (v > 0 ? i : last), 0);

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Name', flex: 1 },
    { field: 'email', headerName: 'Email', flex: 1 },
    { field: 'salary', headerName: 'Salary', flex: 1, valueFormatter: (v) => (v ? formatCurrency(v as number) : '—') },
    { field: 'employmentMode', headerName: 'Employment', flex: 1 },
    { field: 'loanAmount', headerName: 'Loan Amount', flex: 1, valueFormatter: (v) => (v ? formatCurrency(v as number) : '—') },
    { field: 'status', headerName: 'Status', flex: 1 },
    { field: 'createdAt', headerName: 'Created', flex: 1, valueFormatter: (v) => formatDate(v as string) },
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Admin Borrowers</Typography>

      <Typography variant="h6" gutterBottom>Journey Funnel</Typography>
      <Stepper activeStep={activeStep >= 0 ? activeStep : 0} alternativeLabel sx={{ mb: 4 }}>
        {funnelSteps.map((label, i) => (
          <Step key={label}>
            <StepLabel>{`${label} (${funnelValues[i]})`}</StepLabel>
          </Step>
        ))}
      </Stepper>

      <Typography variant="h6" gutterBottom>Borrowers</Typography>
      <Box sx={{ height: 500 }}>
        <DataGrid
          rows={borrowers}
          columns={columns}
          getRowId={(r) => r.id as string}
          loading={isLoading}
          pageSizeOptions={[10, 25]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
        />
      </Box>
    </Box>
  );
}
