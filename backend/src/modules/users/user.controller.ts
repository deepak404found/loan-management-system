import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../shared/types/express.js';
import { sendSuccess } from '../../shared/utils/response.js';
import { userService } from './user.service.js';

export class UserController {
  async listStaff(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const users = await userService.listStaffUsers();
      sendSuccess(res, 'Staff users retrieved successfully', users);
    } catch (error) {
      next(error);
    }
  }

  async createStaff(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await userService.createStaffUser(req.user!.id, req.body);
      sendSuccess(res, 'Executive created successfully', user, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateStaff(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await userService.updateStaffUser(String(req.params.id), req.body);
      sendSuccess(res, 'Executive updated successfully', user);
    } catch (error) {
      next(error);
    }
  }
}

export const userController = new UserController();
