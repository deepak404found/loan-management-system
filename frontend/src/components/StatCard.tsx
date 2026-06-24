import { Card, CardContent, Grid2 as Grid, Skeleton, Typography } from '@mui/material';

interface StatCardProps {
  title: string;
  value: string | number;
  loading?: boolean;
}

export function StatCard({ title, value, loading }: StatCardProps) {
  if (loading) {
    return (
      <Card>
        <CardContent>
          <Skeleton height={24} width="60%" />
          <Skeleton height={40} width="40%" sx={{ mt: 1 }} />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent>
        <Typography color="text.secondary" variant="body2">
          {title}
        </Typography>
        <Typography variant="h5" sx={{ mt: 1 }}>
          {value}
        </Typography>
      </CardContent>
    </Card>
  );
}

interface StatGridProps {
  items: StatCardProps[];
  loading?: boolean;
}

export function StatGrid({ items, loading }: StatGridProps) {
  return (
    <Grid container spacing={2} sx={{ mb: 3 }}>
      {items.map((item) => (
        <Grid key={item.title} size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard {...item} loading={loading} />
        </Grid>
      ))}
    </Grid>
  );
}
