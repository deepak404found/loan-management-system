import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../shared/types/express.js';
import { sendSuccess } from '../../shared/utils/response.js';
import { loanService } from './loan.service.js';

export class LoanController {
  async create(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { amount, tenureDays } = req.body;
      const loan = await loanService.createLoan(req.user!.id, amount, tenureDays);
      sendSuccess(res, 'Loan application submitted', loan, 201);
    } catch (error) {
      next(error);
    }
  }

  async list(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const loans = await loanService.getLoans(req.user!.role, req.user!.id);
      sendSuccess(res, 'Loans retrieved successfully', loans);
    } catch (error) {
      next(error);
    }
  }

  async getById(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const loan = await loanService.getLoanById(String(req.params.id), req.user!.role, req.user!.id);
      sendSuccess(res, 'Loan retrieved successfully', loan);
    } catch (error) {
      next(error);
    }
  }

  async approve(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const loan = await loanService.approveLoan(String(req.params.id));
      sendSuccess(res, 'Loan approved successfully', loan);
    } catch (error) {
      next(error);
    }
  }

  async reject(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { rejectionReason } = req.body;
      const loan = await loanService.rejectLoan(String(req.params.id), rejectionReason);
      sendSuccess(res, 'Loan rejected successfully', loan);
    } catch (error) {
      next(error);
    }
  }

  async disburse(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const loan = await loanService.disburseLoan(String(req.params.id));
      sendSuccess(res, 'Loan disbursed successfully', loan);
    } catch (error) {
      next(error);
    }
  }
}

export const loanController = new LoanController();
