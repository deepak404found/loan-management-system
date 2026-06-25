import { Types } from 'mongoose';
import { LoanStatus, Role } from '../../shared/constants/enums.js';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from '../../shared/errors/index.js';
import { loanRepository } from '../loan/loan.repository.js';
import { getBorrowerId } from '../../shared/utils/borrowerId.js';
import { paymentRepository } from './payment.repository.js';

export class PaymentService {
  async createPayment(
    userId: string,
    loanId: string,
    utrNumber: string,
    amount: number,
    paymentDate: Date,
  ) {
    const loan = await loanRepository.findById(loanId);
    if (!loan) throw new NotFoundError('Loan not found');

    if (loan.status !== LoanStatus.DISBURSED) {
      throw new ValidationError('Payments can only be recorded for disbursed loans');
    }

    const totalPaid = await paymentRepository.getTotalPaidForLoan(loanId);
    const outstanding = loan.totalRepayment - totalPaid;

    if (amount > outstanding) {
      throw new ValidationError(`Payment amount exceeds outstanding balance of ₹${outstanding.toFixed(2)}`);
    }

    const existingUtr = await paymentRepository.findByUtrNumber(utrNumber);
    if (existingUtr) {
      throw new ConflictError('UTR number already exists');
    }

    try {
      const payment = await paymentRepository.create({
        loanId: new Types.ObjectId(loanId),
        utrNumber,
        amount,
        paymentDate,
        createdBy: new Types.ObjectId(userId),
      });

      const newTotalPaid = totalPaid + amount;
      if (newTotalPaid >= loan.totalRepayment) {
        await loanRepository.updateStatus(loanId, LoanStatus.CLOSED, {
          closedAt: new Date(),
        });
      }

      return payment;
    } catch (error: unknown) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictError('UTR number already exists');
      }
      throw error;
    }
  }

  async getPaymentsByLoan(loanId: string, role: Role, userId: string) {
    const loan = await loanRepository.findById(loanId);
    if (!loan) throw new NotFoundError('Loan not found');

    if (role === Role.BORROWER && getBorrowerId(loan.borrowerId) !== userId) {
      throw new ForbiddenError('Access denied');
    }

    return paymentRepository.findByLoanId(loanId);
  }

  async getOutstanding(loanId: string): Promise<number> {
    const loan = await loanRepository.findById(loanId);
    if (!loan) throw new NotFoundError('Loan not found');

    const totalPaid = await paymentRepository.getTotalPaidForLoan(loanId);
    return Math.max(0, loan.totalRepayment - totalPaid);
  }
}

export const paymentService = new PaymentService();
