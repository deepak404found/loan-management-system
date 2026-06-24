import type { Role } from '@/shared/rbac';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  userType: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface BorrowerProfile {
  _id: string;
  userId: string;
  fullName: string;
  pan: string;
  dob: string;
  monthlySalary: number;
  employmentMode: string;
  salarySlipUrl?: string;
  isEligible: boolean;
  breReason?: string;
}

export interface Loan {
  _id: string;
  borrowerId: string | { _id: string; name: string; email: string };
  amount: number;
  tenureDays: number;
  interestRate: number;
  interestAmount: number;
  totalRepayment: number;
  status: string;
  rejectionReason?: string;
  sanctionedAt?: string;
  disbursedAt?: string;
  closedAt?: string;
  createdAt: string;
}

export interface Payment {
  _id: string;
  loanId: string;
  utrNumber: string;
  amount: number;
  paymentDate: string;
  createdAt: string;
}

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: string;
  userType: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
