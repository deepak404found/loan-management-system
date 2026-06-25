import { Badge } from '@/components/ui/Card';

type BadgeColor = 'green' | 'slate' | 'blue' | 'red' | 'orange' | 'purple' | 'teal' | 'amber';

const LOAN_STATUS_COLORS: Record<string, BadgeColor> = {
  APPLIED: 'blue',
  SANCTIONED: 'teal',
  DISBURSED: 'orange',
  CLOSED: 'green',
  REJECTED: 'red',
};

export function LoanStatusBadge({ status }: { status: string }) {
  const color = LOAN_STATUS_COLORS[status] ?? 'slate';
  return <Badge color={color}>{status}</Badge>;
}

export function AppliedBadge({ applied }: { applied: boolean }) {
  return applied ? <Badge color="blue">Applied</Badge> : <Badge color="slate">Not applied</Badge>;
}
