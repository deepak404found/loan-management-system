import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../shared/types/express.js';
import { sendSuccess } from '../../shared/utils/response.js';
import { paymentService } from './payment.service.js';

export class PaymentController {
  async create(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { loanId, utrNumber, amount, paymentDate } = req.body;
      const payment = await paymentService.createPayment(
        req.user!.id,
        loanId,
        utrNumber,
        amount,
        paymentDate,
      );
      sendSuccess(res, 'Payment recorded successfully', payment, 201);
    } catch (error) {
      next(error);
    }
  }

  async getByLoanId(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const payments = await paymentService.getPaymentsByLoan(
        String(req.params.loanId),
        req.user!.role,
        req.user!.id,
      );
      sendSuccess(res, 'Payments retrieved successfully', payments);
    } catch (error) {
      next(error);
    }
  }
}

export const paymentController = new PaymentController();
