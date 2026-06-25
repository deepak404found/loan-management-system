import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/cn';

interface StatCardProps {
  title: string;
  value: string | number;
  loading?: boolean;
  onClick?: () => void;
  active?: boolean;
}

export function StatCard({ title, value, loading, onClick, active }: StatCardProps) {
  if (loading) {
    return (
      <Card>
        <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200" />
        <div className="mt-2 h-8 w-1/3 animate-pulse rounded bg-slate-200" />
      </Card>
    );
  }

  const content = (
    <>
      <p className="text-sm text-slate-500">{title}</p>
      <p className="mt-1 text-2xl font-semibold text-slate-900">{value}</p>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn(
          'w-full rounded-lg border bg-white p-4 text-left shadow-sm transition',
          active ? 'border-blue-500 ring-2 ring-blue-200' : 'border-slate-200 hover:border-slate-300',
        )}
      >
        {content}
      </button>
    );
  }

  return <Card>{content}</Card>;
}

interface StatGridProps {
  items: StatCardProps[];
  loading?: boolean;
}

export function StatGrid({ items, loading }: StatGridProps) {
  return (
    <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <StatCard key={item.title} {...item} loading={loading} />
      ))}
    </div>
  );
}
