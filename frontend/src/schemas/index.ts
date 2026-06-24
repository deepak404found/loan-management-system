import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const borrowerProfileSchema = z.object({
  fullName: z.string().min(1, 'Full name is required'),
  pan: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN format'),
  dob: z.string().min(1, 'Date of birth is required'),
  monthlySalary: z.coerce.number().positive('Salary must be positive'),
  employmentMode: z.enum(['SALARIED', 'SELF_EMPLOYED', 'UNEMPLOYED']),
});

export const paymentSchema = z.object({
  loanId: z.string().min(1),
  utrNumber: z.string().min(1, 'UTR is required'),
  amount: z.coerce.number().positive('Amount must be positive'),
  paymentDate: z.string().min(1, 'Payment date is required'),
});

export type LoginForm = z.infer<typeof loginSchema>;
export type RegisterForm = z.infer<typeof registerSchema>;
export type BorrowerProfileForm = z.infer<typeof borrowerProfileSchema>;
export type PaymentForm = z.infer<typeof paymentSchema>;

export const createStaffUserSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['SALES', 'SANCTION', 'DISBURSEMENT', 'COLLECTION']),
});

export const updateStaffUserSchema = z.object({
  name: z.string().min(1).optional(),
  role: z.enum(['SALES', 'SANCTION', 'DISBURSEMENT', 'COLLECTION']).optional(),
  isActive: z.boolean().optional(),
});

export type CreateStaffUserForm = z.infer<typeof createStaffUserSchema>;
export type UpdateStaffUserForm = z.infer<typeof updateStaffUserSchema>;
