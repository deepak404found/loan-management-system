import { Box, Typography } from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { useState } from 'react';
import { FunnelStages, OPERATIONS_FUNNEL_STAGES } from '@/components/FunnelStages';
import { useGetOperationsDashboardQuery } from '@/services/api';
import { formatCurrency, formatDate } from '@/utils/format';

export function AdminOperationsPage() {
  const [activeStage, setActiveStage] = useState(0);
  const { data, isLoading } = useGetOperationsDashboardQuery();
  const ops = (data?.data ?? {}) as Record<string, Record<string, unknown>>;

  const sales = ops.sales ?? {};
  const sanction = ops.sanction ?? {};
  const disbursement = ops.disbursement ?? {};
  const collection = ops.collection ?? {};

  const counts = [
    (sales.borrowers as unknown[])?.length ?? 0,
    (sanction.applications as unknown[])?.length ?? 0,
    (disbursement.loans as unknown[])?.length ?? 0,
    (collection.loans as unknown[])?.length ?? 0,
  ];

  const funnelStages = OPERATIONS_FUNNEL_STAGES.map((stage, index) => ({
    ...stage,
    count: counts[index],
  }));

  const salesRows = (sales.borrowers as Array<Record<string, unknown>>) ?? [];
  const sanctionRows = (sanction.applications as Array<Record<string, unknown>>) ?? [];
  const disbursementRows = (disbursement.loans as Array<Record<string, unknown>>) ?? [];
  const collectionRows = (collection.loans as Array<Record<string, unknown>>) ?? [];

  const salesCols: GridColDef[] = [
    { field: 'name', headerName: 'Name', flex: 1 },
    { field: 'email', headerName: 'Email', flex: 1 },
    { field: 'registrationDate', headerName: 'Registered', flex: 1, valueFormatter: (v) => formatDate(v as string) },
    { field: 'hasApplied', headerName: 'Applied', flex: 1, valueFormatter: (v) => (v ? 'Yes' : 'No') },
  ];

  const sanctionCols: GridColDef[] = [
    { field: 'borrowerName', headerName: 'Borrower', flex: 1 },
    { field: 'loanAmount', headerName: 'Amount', flex: 1, valueFormatter: (v) => formatCurrency(v as number) },
    { field: 'appliedDate', headerName: 'Applied', flex: 1, valueFormatter: (v) => formatDate(v as string) },
  ];

  const disbursementCols: GridColDef[] = [
    { field: 'borrowerName', headerName: 'Borrower', flex: 1 },
    { field: 'loanAmount', headerName: 'Amount', flex: 1, valueFormatter: (v) => formatCurrency(v as number) },
    { field: 'sanctionDate', headerName: 'Sanctioned', flex: 1, valueFormatter: (v) => (v ? formatDate(v as string) : '—') },
  ];

  const collectionCols: GridColDef[] = [
    { field: 'borrowerName', headerName: 'Borrower', flex: 1 },
    { field: 'outstandingAmount', headerName: 'Outstanding', flex: 1, valueFormatter: (v) => formatCurrency(v as number) },
    { field: 'paidAmount', headerName: 'Paid', flex: 1, valueFormatter: (v) => formatCurrency(v as number) },
  ];

  const stageData = [
    { rows: salesRows, cols: salesCols, id: 'id', title: 'Sales' },
    { rows: sanctionRows, cols: sanctionCols, id: 'loanId', title: 'Sanction' },
    { rows: disbursementRows, cols: disbursementCols, id: 'loanId', title: 'Disbursement' },
    { rows: collectionRows, cols: collectionCols, id: 'loanId', title: 'Collection' },
  ];

  const current = stageData[activeStage];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Admin Operations
      </Typography>

      <FunnelStages
        stages={funnelStages}
        activeIndex={activeStage}
        onChange={setActiveStage}
      />

      <Typography variant="h6" gutterBottom sx={{ color: 'text.secondary' }}>
        {current.title} Overview
      </Typography>

      <Box sx={{ height: 400 }}>
        <DataGrid
          rows={current.rows}
          columns={current.cols}
          getRowId={(r) => r[current.id] as string}
          loading={isLoading}
          pageSizeOptions={[5, 10, 25]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
        />
      </Box>
    </Box>
  );
}
