import { INTEREST_RATE_ANNUAL } from '../constants/loan.js';

export function calculateInterest(amount: number, tenureDays: number): {
  interestAmount: number;
  totalRepayment: number;
} {
  const interestAmount =
    (amount * INTEREST_RATE_ANNUAL * tenureDays) / (365 * 100);
  const roundedInterest = Math.round(interestAmount * 100) / 100;
  const totalRepayment = Math.round((amount + roundedInterest) * 100) / 100;
  return { interestAmount: roundedInterest, totalRepayment };
}
