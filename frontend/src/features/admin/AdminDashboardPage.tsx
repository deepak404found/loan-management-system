import { Box, Card, CardContent, List, ListItem, ListItemText, Typography } from '@mui/material';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { StatGrid } from '@/components/StatCard';
import { useGetAdminDashboardQuery } from '@/services/api';
import { formatCurrency, formatDate } from '@/utils/format';

const COLORS = ['#1976d2', '#2e7d32', '#ed6c02', '#9c27b0', '#d32f2f', '#0288d1'];

export function AdminDashboardPage() {
  const { data, isLoading } = useGetAdminDashboardQuery();
  const dashboard = data?.data as Record<string, unknown> | undefined;

  const metrics = (dashboard?.metrics ?? {}) as Record<string, number>;
  const financial = (dashboard?.financial ?? {}) as Record<string, number>;
  const statusDistribution = (dashboard?.loanStatusDistribution ?? []) as Array<{ status: string; count: number }>;
  const recentApplications = (dashboard?.recentApplications ?? []) as Array<Record<string, unknown>>;
  const recentPayments = (dashboard?.recentPayments ?? []) as Array<Record<string, unknown>>;

  const pipelineData = statusDistribution.map((s) => ({ name: s.status, count: s.count }));

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Admin Dashboard</Typography>

      <Typography variant="h6" gutterBottom>Analytics</Typography>
      <StatGrid
        loading={isLoading}
        items={[
          { title: 'Total Borrowers', value: metrics.totalBorrowers ?? 0 },
          { title: 'Total Loans', value: metrics.totalLoans ?? 0 },
          { title: 'Applied', value: metrics.applied ?? 0 },
          { title: 'Sanctioned', value: metrics.sanctioned ?? 0 },
          { title: 'Disbursed', value: metrics.disbursed ?? 0 },
          { title: 'Closed', value: metrics.closed ?? 0 },
          { title: 'Rejected', value: metrics.rejected ?? 0 },
        ]}
      />

      <Typography variant="h6" gutterBottom>Financial</Typography>
      <StatGrid
        loading={isLoading}
        items={[
          { title: 'Total Loan Amount', value: formatCurrency(financial.totalLoanAmount ?? 0) },
          { title: 'Total Disbursed', value: formatCurrency(financial.totalDisbursedAmount ?? 0) },
          { title: 'Total Collected', value: formatCurrency(financial.totalCollectedAmount ?? 0) },
          { title: 'Outstanding', value: formatCurrency(financial.outstandingAmount ?? 0) },
        ]}
      />

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3, mb: 3 }}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Loan Status Distribution</Typography>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={statusDistribution} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={80} label>
                  {statusDistribution.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Loan Pipeline</Typography>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={pipelineData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#1976d2" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </Box>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>Collection Trends</Typography>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={[{ month: 'Current', amount: financial.totalCollectedAmount ?? 0 }]}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="amount" stroke="#2e7d32" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Recent Applications</Typography>
            <List dense>
              {recentApplications.slice(0, 5).map((app) => (
                <ListItem key={app._id as string}>
                  <ListItemText
                    primary={`${formatCurrency(app.amount as number)} - ${app.status as string}`}
                    secondary={formatDate(app.createdAt as string)}
                  />
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Recent Payments</Typography>
            <List dense>
              {recentPayments.slice(0, 5).map((p) => (
                <ListItem key={p._id as string}>
                  <ListItemText
                    primary={`${p.utrNumber as string} - ${formatCurrency(p.amount as number)}`}
                    secondary={formatDate(p.paymentDate as string)}
                  />
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
