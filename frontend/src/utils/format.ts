import dayjs from 'dayjs';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Exact rupee amounts (paise) for payments and outstanding balances */
export function formatCurrencyExact(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(date: string | Date): string {
  return dayjs(date).format('DD MMM YYYY');
}

export function calculateInterest(amount: number, tenureDays: number): {
  interestAmount: number;
  totalRepayment: number;
} {
  const interestAmount = (amount * 12 * tenureDays) / (365 * 100);
  const roundedInterest = Math.round(interestAmount * 100) / 100;
  const totalRepayment = Math.round((amount + roundedInterest) * 100) / 100;
  return { interestAmount: roundedInterest, totalRepayment };
}
