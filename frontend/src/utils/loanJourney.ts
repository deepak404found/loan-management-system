import type { Loan } from '@/types';

export const LOAN_JOURNEY_STEPS = ['Applied', 'Sanctioned', 'Disbursed', 'Closed'] as const;

export function getLoanJourneyStep(status: Loan['status']): number {
  switch (status) {
    case 'APPLIED':
    case 'REJECTED':
      return 0;
    case 'SANCTIONED':
      return 1;
    case 'DISBURSED':
      return 2;
    case 'CLOSED':
      return 3;
    default:
      return 0;
  }
}
