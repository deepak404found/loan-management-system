import { EmploymentMode } from '../../shared/constants/enums.js';
import { ConflictError, NotFoundError, ValidationError } from '../../shared/errors/index.js';
import { runBre } from '../../shared/utils/breEngine.js';
import { borrowerRepository } from './borrower.repository.js';

export class BorrowerService {
  async createOrUpdateProfile(
    userId: string,
    data: {
      fullName: string;
      pan: string;
      dob: Date;
      monthlySalary: number;
      employmentMode: EmploymentMode;
    },
  ) {
    const pan = data.pan.toUpperCase();
    const existingByPan = await borrowerRepository.findByPan(pan);
    if (existingByPan && String(existingByPan.userId) !== userId) {
      throw new ConflictError('PAN already registered');
    }

    const breResult = runBre({
      dob: data.dob,
      monthlySalary: data.monthlySalary,
      pan,
      employmentMode: data.employmentMode,
    });

    try {
      const profile = await borrowerRepository.upsertByUserId(userId, {
        userId: userId as unknown as import('mongoose').Types.ObjectId,
        fullName: data.fullName,
        pan,
        dob: data.dob,
        monthlySalary: data.monthlySalary,
        employmentMode: data.employmentMode,
        isEligible: breResult.eligible,
        breReason: breResult.reason,
      });

      return {
        profile,
        bre: breResult,
      };
    } catch (error: unknown) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictError('PAN already registered');
      }
      throw error;
    }
  }

  async getProfile(userId: string) {
    const profile = await borrowerRepository.findByUserId(userId);
    if (!profile) {
      throw new NotFoundError('Borrower profile not found');
    }
    return profile;
  }

  async uploadSalarySlip(userId: string, filename: string) {
    const profile = await borrowerRepository.findByUserId(userId);
    if (!profile) {
      throw new NotFoundError('Borrower profile not found. Create profile first.');
    }
    if (!profile.isEligible) {
      throw new ValidationError(profile.breReason ?? 'Not eligible to upload documents');
    }

    const salarySlipUrl = `/uploads/${filename}`;
    const updated = await borrowerRepository.updateSalarySlip(userId, salarySlipUrl);
    return updated;
  }
}

export const borrowerService = new BorrowerService();
