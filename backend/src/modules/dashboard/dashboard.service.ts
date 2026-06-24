import { Types } from 'mongoose';
import { LoanStatus, Role, UserType } from '../../shared/constants/enums.js';
import { BorrowerProfile } from '../borrower/borrower.model.js';
import { User } from '../auth/user.model.js';
import { Loan } from '../loan/loan.model.js';
import { loanRepository } from '../loan/loan.repository.js';
import { paymentRepository } from '../payment/payment.repository.js';

export class DashboardService {
  async getAdminDashboard() {
    const statusCounts = await loanRepository.countByStatus();
    const financials = await loanRepository.aggregateFinancials();
    const totalCollected = await paymentRepository.getTotalCollected();
    const outstandingAmount = financials.totalDisbursedAmount - totalCollected;

    const totalBorrowers = await User.countDocuments({ userType: UserType.BORROWER });
    const totalLoans = await Loan.countDocuments();

    const recentApplications = await Loan.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('borrowerId', 'name email');

    const recentPayments = await paymentRepository.findRecent(10);

    const borrowers = await User.find({ userType: UserType.BORROWER })
      .sort({ createdAt: -1 })
      .lean();

    const borrowerList = await Promise.all(
      borrowers.map(async (borrower) => {
        const profile = await BorrowerProfile.findOne({ userId: borrower._id }).lean();
        const latestLoan = await Loan.findOne({ borrowerId: borrower._id })
          .sort({ createdAt: -1 })
          .lean();

        return {
          id: String(borrower._id),
          name: borrower.name,
          email: borrower.email,
          salary: profile?.monthlySalary ?? null,
          employmentMode: profile?.employmentMode ?? null,
          loanAmount: latestLoan?.amount ?? null,
          status: latestLoan?.status ?? null,
          createdAt: borrower.createdAt,
        };
      }),
    );

    const funnel = {
      registered: totalBorrowers,
      applied: statusCounts[LoanStatus.APPLIED] ?? 0,
      sanctioned:
        (statusCounts[LoanStatus.SANCTIONED] ?? 0) +
        (statusCounts[LoanStatus.DISBURSED] ?? 0) +
        (statusCounts[LoanStatus.CLOSED] ?? 0),
      disbursed:
        (statusCounts[LoanStatus.DISBURSED] ?? 0) + (statusCounts[LoanStatus.CLOSED] ?? 0),
      closed: statusCounts[LoanStatus.CLOSED] ?? 0,
    };

    return {
      metrics: {
        totalBorrowers,
        totalLoans,
        applied: statusCounts[LoanStatus.APPLIED] ?? 0,
        sanctioned: statusCounts[LoanStatus.SANCTIONED] ?? 0,
        disbursed: statusCounts[LoanStatus.DISBURSED] ?? 0,
        closed: statusCounts[LoanStatus.CLOSED] ?? 0,
        rejected: statusCounts[LoanStatus.REJECTED] ?? 0,
        activeLoans: statusCounts[LoanStatus.DISBURSED] ?? 0,
      },
      financial: {
        totalLoanAmount: financials.totalLoanAmount,
        totalDisbursedAmount: financials.totalDisbursedAmount,
        totalCollectedAmount: totalCollected,
        outstandingAmount: Math.max(0, outstandingAmount),
      },
      funnel,
      borrowers: borrowerList,
      recentApplications,
      recentPayments,
      loanStatusDistribution: Object.entries(statusCounts).map(([status, count]) => ({
        status,
        count,
      })),
    };
  }

  async getOperationsDashboard(role: Role) {
    switch (role) {
      case Role.SALES:
        return this.getSalesDashboard();
      case Role.SANCTION:
        return this.getSanctionDashboard();
      case Role.DISBURSEMENT:
        return this.getDisbursementDashboard();
      case Role.COLLECTION:
        return this.getCollectionDashboard();
      case Role.ADMIN:
        return {
          sales: await this.getSalesDashboard(),
          sanction: await this.getSanctionDashboard(),
          disbursement: await this.getDisbursementDashboard(),
          collection: await this.getCollectionDashboard(),
        };
      default:
        return {};
    }
  }

  private async getSalesDashboard() {
    const borrowers = await User.find({ userType: UserType.BORROWER })
      .sort({ createdAt: -1 })
      .lean();

    const borrowerList = await Promise.all(
      borrowers.map(async (borrower) => {
        const hasApplied = await Loan.exists({ borrowerId: borrower._id });
        const profile = await BorrowerProfile.findOne({ userId: borrower._id }).lean();
        return {
          id: String(borrower._id),
          name: borrower.name,
          email: borrower.email,
          registrationDate: borrower.createdAt,
          hasApplied: !!hasApplied,
          profile,
        };
      }),
    );

    const appliedLeads = borrowerList.filter((b) => b.hasApplied).length;

    return {
      cards: {
        totalLeads: borrowerList.length,
        appliedLeads,
      },
      borrowers: borrowerList,
    };
  }

  private async getSanctionDashboard() {
    const applied = await loanRepository.findByStatus(LoanStatus.APPLIED);
    const sanctioned = await Loan.countDocuments({ status: LoanStatus.SANCTIONED });
    const rejected = await Loan.countDocuments({ status: LoanStatus.REJECTED });

    const applications = await Promise.all(
      applied.map(async (loan) => {
        const borrower = loan.borrowerId as unknown as { _id: Types.ObjectId; name: string; email: string };
        const profile = await BorrowerProfile.findOne({ userId: borrower._id ?? loan.borrowerId });
        return {
          loanId: String(loan._id),
          borrowerName: profile?.fullName ?? borrower?.name ?? 'Unknown',
          salary: profile?.monthlySalary ?? 0,
          loanAmount: loan.amount,
          tenure: loan.tenureDays,
          appliedDate: loan.createdAt,
          salarySlipUrl: profile?.salarySlipUrl,
        };
      }),
    );

    return {
      cards: {
        pendingApplications: applied.length,
        approved: sanctioned,
        rejected,
      },
      applications,
    };
  }

  private async getDisbursementDashboard() {
    const readyToDisburse = await loanRepository.findByStatus(LoanStatus.SANCTIONED);
    const disbursedToday = await loanRepository.findDisbursedToday();

    const loans = readyToDisburse.map((loan) => {
      const borrower = loan.borrowerId as unknown as { name?: string };
      return {
        loanId: String(loan._id),
        borrowerName: borrower?.name ?? 'Unknown',
        loanAmount: loan.amount,
        totalRepayment: loan.totalRepayment,
        sanctionDate: loan.sanctionedAt,
      };
    });

    return {
      cards: {
        readyToDisburse: readyToDisburse.length,
        disbursedToday: disbursedToday.length,
      },
      loans,
    };
  }

  private async getCollectionDashboard() {
    const activeLoans = await loanRepository.findByStatus(LoanStatus.DISBURSED);

    let totalOutstanding = 0;
    const loans = await Promise.all(
      activeLoans.map(async (loan) => {
        const paidAmount = await paymentRepository.getTotalPaidForLoan(String(loan._id));
        const outstandingAmount = loan.totalRepayment - paidAmount;
        totalOutstanding += outstandingAmount;
        const borrower = loan.borrowerId as unknown as { name?: string };
        return {
          loanId: String(loan._id),
          borrowerName: borrower?.name ?? 'Unknown',
          loanAmount: loan.amount,
          totalRepayment: loan.totalRepayment,
          paidAmount,
          outstandingAmount,
        };
      }),
    );

    return {
      cards: {
        activeLoans: activeLoans.length,
        outstandingAmount: totalOutstanding,
      },
      loans,
    };
  }
}

export const dashboardService = new DashboardService();
