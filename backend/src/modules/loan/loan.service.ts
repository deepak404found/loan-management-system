import { Types } from 'mongoose';
import { LoanStatus, Role } from '../../shared/constants/enums.js';
import { INTEREST_RATE_ANNUAL } from '../../shared/constants/loan.js';
import {
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from '../../shared/errors/index.js';
import { calculateInterest } from '../../shared/utils/interestCalculator.js';
import { getBorrowerId } from '../../shared/utils/borrowerId.js';
import { borrowerRepository } from '../borrower/borrower.repository.js';
import { loanRepository } from './loan.repository.js';

const VALID_TRANSITIONS: Record<LoanStatus, LoanStatus[]> = {
  [LoanStatus.APPLIED]: [LoanStatus.SANCTIONED, LoanStatus.REJECTED],
  [LoanStatus.SANCTIONED]: [LoanStatus.DISBURSED],
  [LoanStatus.DISBURSED]: [LoanStatus.CLOSED],
  [LoanStatus.CLOSED]: [],
  [LoanStatus.REJECTED]: [],
};

export class LoanService {
  private assertTransition(current: LoanStatus, next: LoanStatus): void {
    if (!VALID_TRANSITIONS[current]?.includes(next)) {
      throw new ValidationError(`Invalid status transition from ${current} to ${next}`);
    }
  }

  async createLoan(borrowerId: string, amount: number, tenureDays: number) {
    const profile = await borrowerRepository.findByUserId(borrowerId);
    if (!profile) {
      throw new ValidationError('Borrower profile is required');
    }
    if (!profile.isEligible) {
      throw new ValidationError(profile.breReason ?? 'Borrower is not eligible');
    }
    if (!profile.salarySlipUrl) {
      throw new ValidationError('Salary slip upload is required');
    }

    const existingApplied = await loanRepository.findAppliedByBorrower(borrowerId);
    if (existingApplied) {
      throw new ValidationError('An applied loan already exists');
    }

    const { interestAmount, totalRepayment } = calculateInterest(amount, tenureDays);

    return loanRepository.create({
      borrowerId: new Types.ObjectId(borrowerId),
      amount,
      tenureDays,
      interestRate: INTEREST_RATE_ANNUAL,
      interestAmount,
      totalRepayment,
      status: LoanStatus.APPLIED,
    });
  }

  async getLoans(role: Role, userId: string) {
    switch (role) {
      case Role.BORROWER:
        return loanRepository.findByBorrowerId(userId);
      case Role.SANCTION:
        return loanRepository.findByStatus(LoanStatus.APPLIED);
      case Role.DISBURSEMENT:
        return loanRepository.findByStatus(LoanStatus.SANCTIONED);
      case Role.COLLECTION:
        return loanRepository.findByStatus(LoanStatus.DISBURSED);
      case Role.ADMIN:
        return loanRepository.findAll();
      default:
        return [];
    }
  }

  async getLoanById(id: string, role: Role, userId: string) {
    const loan = await loanRepository.findById(id);
    if (!loan) {
      throw new NotFoundError('Loan not found');
    }

    if (role === Role.BORROWER && getBorrowerId(loan.borrowerId) !== userId) {
      throw new ForbiddenError('Access denied');
    }

    return loan;
  }

  async approveLoan(id: string) {
    const loan = await loanRepository.findById(id);
    if (!loan) throw new NotFoundError('Loan not found');

    this.assertTransition(loan.status, LoanStatus.SANCTIONED);
    return loanRepository.updateStatus(id, LoanStatus.SANCTIONED, {
      sanctionedAt: new Date(),
    });
  }

  async rejectLoan(id: string, rejectionReason: string) {
    const loan = await loanRepository.findById(id);
    if (!loan) throw new NotFoundError('Loan not found');

    this.assertTransition(loan.status, LoanStatus.REJECTED);
    return loanRepository.updateStatus(id, LoanStatus.REJECTED, { rejectionReason });
  }

  async disburseLoan(id: string) {
    const loan = await loanRepository.findById(id);
    if (!loan) throw new NotFoundError('Loan not found');

    this.assertTransition(loan.status, LoanStatus.DISBURSED);
    return loanRepository.updateStatus(id, LoanStatus.DISBURSED, {
      disbursedAt: new Date(),
    });
  }
}

export const loanService = new LoanService();
