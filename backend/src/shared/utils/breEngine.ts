import {
  MAX_AGE,
  MIN_AGE,
  MIN_SALARY,
  PAN_REGEX,
} from '../constants/loan.js';
import { EmploymentMode } from '../constants/enums.js';

export interface BreInput {
  dob: Date;
  monthlySalary: number;
  pan: string;
  employmentMode: EmploymentMode;
}

export interface BreResult {
  eligible: boolean;
  reason?: string;
}

function calculateAge(dob: Date): number {
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

export function runBre(input: BreInput): BreResult {
  const age = calculateAge(input.dob);

  if (age < MIN_AGE || age > MAX_AGE) {
    return { eligible: false, reason: `Age must be between ${MIN_AGE} and ${MAX_AGE} years` };
  }

  if (input.monthlySalary < MIN_SALARY) {
    return { eligible: false, reason: 'Salary below minimum threshold' };
  }

  if (!PAN_REGEX.test(input.pan.toUpperCase())) {
    return { eligible: false, reason: 'Invalid PAN format' };
  }

  if (input.employmentMode === EmploymentMode.UNEMPLOYED) {
    return { eligible: false, reason: 'Borrower cannot be unemployed' };
  }

  return { eligible: true };
}
