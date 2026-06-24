import { z } from 'zod';
import { EmploymentMode } from '../shared/constants/enums.js';
import {
  LOAN_AMOUNT_MAX,
  LOAN_AMOUNT_MIN,
  LOAN_TENURE_MAX_DAYS,
  LOAN_TENURE_MIN_DAYS,
  PAN_REGEX,
} from '../shared/constants/loan.js';

export const borrowerProfileSchema = z.object({
  fullName: z.string().min(1, 'Full name is required'),
  pan: z.string().regex(PAN_REGEX, 'Invalid PAN format'),
  dob: z.coerce.date({ invalid_type_error: 'Invalid date of birth' }),
  monthlySalary: z.coerce.number().positive('Salary must be positive'),
  employmentMode: z.nativeEnum(EmploymentMode),
});

export const loanApplicationSchema = z.object({
  amount: z.coerce
    .number()
    .min(LOAN_AMOUNT_MIN, `Minimum loan amount is ₹${LOAN_AMOUNT_MIN}`)
    .max(LOAN_AMOUNT_MAX, `Maximum loan amount is ₹${LOAN_AMOUNT_MAX}`),
  tenureDays: z.coerce
    .number()
    .int()
    .min(LOAN_TENURE_MIN_DAYS, `Minimum tenure is ${LOAN_TENURE_MIN_DAYS} days`)
    .max(LOAN_TENURE_MAX_DAYS, `Maximum tenure is ${LOAN_TENURE_MAX_DAYS} days`),
});

export const rejectLoanSchema = z.object({
  rejectionReason: z.string().min(1, 'Rejection reason is required'),
});

export const loanIdParamSchema = z.object({
  id: z.string().min(1),
});

export const loanIdPaymentParamSchema = z.object({
  loanId: z.string().min(1),
});

export const paymentSchema = z.object({
  loanId: z.string().min(1),
  utrNumber: z.string().min(1, 'UTR number is required'),
  amount: z.coerce.number().positive('Amount must be greater than 0'),
  paymentDate: z.coerce.date({ invalid_type_error: 'Invalid payment date' }),
});
