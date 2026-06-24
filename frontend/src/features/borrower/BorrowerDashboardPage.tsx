import {
  Alert,
  Box,
  Button,
  Step,
  StepLabel,
  Stepper,
  Typography,
} from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { Link } from 'react-router-dom';
import { StatGrid } from '@/components/StatCard';
import { useGetLoansQuery, useGetProfileQuery } from '@/services/api';
import { formatCurrency, formatDate } from '@/utils/format';
import type { Loan } from '@/types';

const journeySteps = ['Personal Details', 'Salary Slip', 'Applied', 'Sanctioned', 'Disbursed', 'Closed'];

function getJourneyStep(profile: { isEligible?: boolean; salarySlipUrl?: string } | undefined, loans: Loan[]): number {
  if (!profile) return 0;
  if (!profile.salarySlipUrl) return profile.isEligible ? 1 : 0;
  const latest = loans[0];
  if (!latest) return 1;
  switch (latest.status) {
    case 'APPLIED': return 2;
    case 'SANCTIONED': return 3;
    case 'DISBURSED': return 4;
    case 'CLOSED': return 5;
    default: return 2;
  }
}

export function BorrowerDashboardPage() {
  const { data: profileData, isLoading: profileLoading, isError: profileError } = useGetProfileQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const { data: loansData, isLoading: loansLoading } = useGetLoansQuery();

  const loans = loansData?.data ?? [];
  const profile = profileError ? undefined : profileData?.data;
  const activeStep = getJourneyStep(profile, loans);

  const totalLoans = loans.length;
  const activeLoans = loans.filter((l) => ['APPLIED', 'SANCTIONED', 'DISBURSED'].includes(l.status)).length;
  const closedLoans = loans.filter((l) => l.status === 'CLOSED').length;

  const columns: GridColDef[] = [
    { field: '_id', headerName: 'Loan ID', flex: 1, valueGetter: (v) => String(v).slice(-8) },
    { field: 'amount', headerName: 'Amount', flex: 1, valueFormatter: (v) => formatCurrency(v as number) },
    { field: 'tenureDays', headerName: 'Tenure', flex: 1, valueFormatter: (v) => `${v} days` },
    { field: 'interestAmount', headerName: 'Interest', flex: 1, valueFormatter: (v) => formatCurrency(v as number) },
    { field: 'totalRepayment', headerName: 'Total Repayment', flex: 1, valueFormatter: (v) => formatCurrency(v as number) },
    { field: 'status', headerName: 'Status', flex: 1 },
    { field: 'createdAt', headerName: 'Applied Date', flex: 1, valueFormatter: (v) => formatDate(v as string) },
    {
      field: 'actions',
      headerName: 'Actions',
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Button component={Link} to={`/borrower/loans/${params.row._id}`} size="small">
          View Details
        </Button>
      ),
    },
  ];

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Borrower Dashboard</Typography>
        <Button component={Link} to="/borrower/apply" variant="contained">
          Apply Loan
        </Button>
      </Box>

      <Typography variant="h6" gutterBottom>
        Journey Tracker
      </Typography>
      <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
        {journeySteps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      <StatGrid
        loading={loansLoading}
        items={[
          { title: 'Total Loans', value: totalLoans },
          { title: 'Active Loans', value: activeLoans },
          { title: 'Closed Loans', value: closedLoans },
        ]}
      />

      {profileLoading ? null : !profile ? (
        <Alert severity="info" sx={{ mb: 2 }}>
          Complete your profile to apply for a loan.
        </Alert>
      ) : !profile.isEligible ? (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {profile.breReason ?? 'You are not eligible to apply for a loan.'}
        </Alert>
      ) : null}

      <Typography variant="h6" gutterBottom>
        My Loans
      </Typography>
      <Box sx={{ height: 400, width: '100%' }}>
        <DataGrid
          rows={loans}
          columns={columns}
          loading={loansLoading}
          getRowId={(row) => row._id}
          pageSizeOptions={[5, 10]}
          initialState={{ pagination: { paginationModel: { pageSize: 5 } } }}
          disableRowSelectionOnClick
        />
      </Box>
    </Box>
  );
}
