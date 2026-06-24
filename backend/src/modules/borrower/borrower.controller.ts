import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../shared/types/express.js';
import { sendSuccess } from '../../shared/utils/response.js';
import { borrowerService } from './borrower.service.js';

export class BorrowerController {
  async createOrUpdateProfile(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await borrowerService.createOrUpdateProfile(req.user!.id, req.body);
      sendSuccess(res, 'Profile saved successfully', result);
    } catch (error) {
      next(error);
    }
  }

  async getProfile(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const profile = await borrowerService.getProfile(req.user!.id);
      sendSuccess(res, 'Profile retrieved successfully', profile);
    } catch (error) {
      next(error);
    }
  }

  async uploadSalarySlip(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      if (!req.file) {
        res.status(400).json({ success: false, message: 'No file uploaded' });
        return;
      }
      const profile = await borrowerService.uploadSalarySlip(req.user!.id, req.file.filename);
      sendSuccess(res, 'Salary slip uploaded successfully', profile);
    } catch (error) {
      next(error);
    }
  }
}

export const borrowerController = new BorrowerController();
