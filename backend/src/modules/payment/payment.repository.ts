import { Types } from 'mongoose';
import { Payment, IPayment } from './payment.model.js';

export class PaymentRepository {
  async create(data: Partial<IPayment>): Promise<IPayment> {
    return Payment.create(data);
  }

  async findByLoanId(loanId: string): Promise<IPayment[]> {
    return Payment.find({ loanId }).sort({ paymentDate: -1 });
  }

  async findByUtrNumber(utrNumber: string): Promise<IPayment | null> {
    return Payment.findOne({ utrNumber });
  }

  async getTotalPaidForLoan(loanId: string): Promise<number> {
    const [result] = await Payment.aggregate([
      { $match: { loanId: new Types.ObjectId(loanId) } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    return result?.total ?? 0;
  }

  async getTotalCollected(): Promise<number> {
    const [result] = await Payment.aggregate([
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    return result?.total ?? 0;
  }

  async findRecent(limit = 10): Promise<IPayment[]> {
    return Payment.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('loanId')
      .populate('createdBy', 'name email');
  }
}

export const paymentRepository = new PaymentRepository();
