import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../shared/types/express.js';
import { sendSuccess } from '../../shared/utils/response.js';
import { dashboardService } from './dashboard.service.js';

export class DashboardController {
  async getAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await dashboardService.getAdminDashboard();
      sendSuccess(res, 'Admin dashboard retrieved successfully', data);
    } catch (error) {
      next(error);
    }
  }

  async getOperations(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await dashboardService.getOperationsDashboard(req.user!.role);
      sendSuccess(res, 'Operations dashboard retrieved successfully', data);
    } catch (error) {
      next(error);
    }
  }
}

export const dashboardController = new DashboardController();
