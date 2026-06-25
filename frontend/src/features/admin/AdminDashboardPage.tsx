'use client';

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
import { Card } from '@/components/ui/Card';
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
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-slate-900">Admin Dashboard</h1>

      <h2 className="mb-3 text-lg font-semibold text-slate-800">Analytics</h2>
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

      <h2 className="mb-3 text-lg font-semibold text-slate-800">Financial</h2>
      <StatGrid
        loading={isLoading}
        items={[
          { title: 'Total Loan Amount', value: formatCurrency(financial.totalLoanAmount ?? 0) },
          { title: 'Total Disbursed', value: formatCurrency(financial.totalDisbursedAmount ?? 0) },
          { title: 'Total Collected', value: formatCurrency(financial.totalCollectedAmount ?? 0) },
          { title: 'Outstanding', value: formatCurrency(financial.outstandingAmount ?? 0) },
        ]}
      />

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <h3 className="mb-3 font-semibold text-slate-800">Loan Status Distribution</h3>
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
        </Card>
        <Card>
          <h3 className="mb-3 font-semibold text-slate-800">Loan Pipeline</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={pipelineData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#1976d2" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <Card className="mb-6">
        <h3 className="mb-3 font-semibold text-slate-800">Collection Trends</h3>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={[{ month: 'Current', amount: financial.totalCollectedAmount ?? 0 }]}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="amount" stroke="#2e7d32" />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <h3 className="mb-3 font-semibold text-slate-800">Recent Applications</h3>
          <ul className="space-y-2 text-sm">
            {recentApplications.slice(0, 5).map((app) => (
              <li key={app._id as string} className="border-b border-slate-100 pb-2 last:border-0">
                <p className="font-medium">
                  {formatCurrency(app.amount as number)} - {app.status as string}
                </p>
                <p className="text-slate-500">{formatDate(app.createdAt as string)}</p>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <h3 className="mb-3 font-semibold text-slate-800">Recent Payments</h3>
          <ul className="space-y-2 text-sm">
            {recentPayments.slice(0, 5).map((p) => (
              <li key={p._id as string} className="border-b border-slate-100 pb-2 last:border-0">
                <p className="font-medium">
                  {p.utrNumber as string} - {formatCurrency(p.amount as number)}
                </p>
                <p className="text-slate-500">{formatDate(p.paymentDate as string)}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
