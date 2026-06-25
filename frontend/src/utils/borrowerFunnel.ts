export const BORROWER_FUNNEL_LABELS = [
  'Registered',
  'Applied',
  'Sanctioned',
  'Disbursed',
  'Closed',
] as const;

export function filterBorrowersByFunnelStage(
  borrowers: Array<Record<string, unknown>>,
  stageIndex: number,
): Array<Record<string, unknown>> {
  switch (stageIndex) {
    case 0:
      return borrowers;
    case 1:
      return borrowers.filter((b) => b.hasAppliedLoan === true || matchesLegacyApplied(b));
    case 2:
      return borrowers.filter((b) => b.hasSanctionedLoan === true || matchesLegacySanctioned(b));
    case 3:
      return borrowers.filter((b) => b.hasDisbursedLoan === true || matchesLegacyDisbursed(b));
    case 4:
      return borrowers.filter((b) => b.hasClosedLoan === true || b.status === 'CLOSED');
    default:
      return borrowers;
  }
}

function matchesLegacyApplied(b: Record<string, unknown>): boolean {
  const status = b.status as string | null;
  return !!status && ['APPLIED', 'SANCTIONED', 'DISBURSED', 'CLOSED', 'REJECTED'].includes(status);
}

function matchesLegacySanctioned(b: Record<string, unknown>): boolean {
  const status = b.status as string | null;
  return !!status && ['SANCTIONED', 'DISBURSED', 'CLOSED'].includes(status);
}

function matchesLegacyDisbursed(b: Record<string, unknown>): boolean {
  const status = b.status as string | null;
  return !!status && ['DISBURSED', 'CLOSED'].includes(status);
}

export function getFunnelStageHint(stageIndex: number): string {
  const hints = [
    'All registered borrowers in the system.',
    'Borrowers who submitted at least one loan application.',
    'Borrowers with a sanctioned, disbursed, or closed loan.',
    'Borrowers with a disbursed or fully closed loan.',
    'Borrowers who have at least one fully closed loan.',
  ];
  return hints[stageIndex] ?? '';
}
