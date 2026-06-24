import { Types } from 'mongoose';
import { LoanStatus } from '../../shared/constants/enums.js';
import { Loan, ILoan } from './loan.model.js';

export class LoanRepository {
  async create(data: Partial<ILoan>): Promise<ILoan> {
    return Loan.create(data);
  }

  async findById(id: string): Promise<ILoan | null> {
    return Loan.findById(id).populate('borrowerId', 'name email');
  }

  async findByBorrowerId(borrowerId: string): Promise<ILoan[]> {
    return Loan.find({ borrowerId }).sort({ createdAt: -1 });
  }

  async findByStatus(status: LoanStatus | LoanStatus[]): Promise<ILoan[]> {
    const filter = Array.isArray(status) ? { status: { $in: status } } : { status };
    return Loan.find(filter)
      .populate('borrowerId', 'name email')
      .sort({ createdAt: -1 });
  }

  async findAll(): Promise<ILoan[]> {
    return Loan.find()
      .populate('borrowerId', 'name email')
      .sort({ createdAt: -1 });
  }

  async updateStatus(
    id: string,
    status: LoanStatus,
    extra: Partial<ILoan> = {},
  ): Promise<ILoan | null> {
    return Loan.findByIdAndUpdate(id, { $set: { status, ...extra } }, { new: true });
  }

  async countByStatus(): Promise<Record<string, number>> {
    const results = await Loan.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    return results.reduce(
      (acc, item) => {
        acc[item._id as string] = item.count;
        return acc;
      },
      {} as Record<string, number>,
    );
  }

  async findAppliedByBorrower(borrowerId: string): Promise<ILoan | null> {
    return Loan.findOne({ borrowerId, status: LoanStatus.APPLIED });
  }

  async aggregateFinancials(): Promise<{
    totalLoanAmount: number;
    totalDisbursedAmount: number;
  }> {
    const [result] = await Loan.aggregate([
      {
        $group: {
          _id: null,
          totalLoanAmount: { $sum: '$amount' },
          totalDisbursedAmount: {
            $sum: {
              $cond: [
                { $in: ['$status', [LoanStatus.DISBURSED, LoanStatus.CLOSED]] },
                '$amount',
                0,
              ],
            },
          },
        },
      },
    ]);
    return {
      totalLoanAmount: result?.totalLoanAmount ?? 0,
      totalDisbursedAmount: result?.totalDisbursedAmount ?? 0,
    };
  }

  async findDisbursedToday(): Promise<ILoan[]> {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);

    return Loan.find({
      status: { $in: [LoanStatus.DISBURSED, LoanStatus.CLOSED] },
      disbursedAt: { $gte: start, $lte: end },
    }).populate('borrowerId', 'name email');
  }
}

export const loanRepository = new LoanRepository();
