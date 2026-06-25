import { BorrowerProfile, IBorrowerProfile } from './borrower.model.js';

export class BorrowerRepository {
  async findByUserId(userId: string): Promise<IBorrowerProfile | null> {
    return BorrowerProfile.findOne({ userId });
  }

  async findByPan(pan: string): Promise<IBorrowerProfile | null> {
    return BorrowerProfile.findOne({ pan });
  }

  async upsertByUserId(
    userId: string,
    data: Partial<IBorrowerProfile>,
  ): Promise<IBorrowerProfile> {
    return BorrowerProfile.findOneAndUpdate(
      { userId },
      { $set: data },
      { upsert: true, new: true, runValidators: true },
    ) as Promise<IBorrowerProfile>;
  }

  async updateSalarySlip(userId: string, salarySlipUrl: string): Promise<IBorrowerProfile | null> {
    return BorrowerProfile.findOneAndUpdate(
      { userId },
      { $set: { salarySlipUrl } },
      { new: true },
    );
  }
}

export const borrowerRepository = new BorrowerRepository();
