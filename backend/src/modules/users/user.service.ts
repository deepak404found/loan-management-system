import bcrypt from 'bcrypt';
import { Role, UserType } from '../../shared/constants/enums.js';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from '../../shared/errors/index.js';
import { userRepository } from './user.repository.js';

export class UserService {
  async listStaffUsers() {
    const users = await userRepository.findStaffUsers();
    return users.map((user) => this.sanitize(user));
  }

  async createStaffUser(
    adminId: string,
    data: { name: string; email: string; password: string; role: Role },
  ) {
    if (data.role === Role.ADMIN || data.role === Role.BORROWER) {
      throw new ValidationError('Only operational executive roles can be created');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    try {
      const user = await userRepository.createStaff({
        name: data.name,
        email: data.email,
        password: hashedPassword,
        role: data.role,
        createdBy: adminId,
      });
      return this.sanitize(user);
    } catch (error: unknown) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictError('Email already registered');
      }
      throw error;
    }
  }

  async updateStaffUser(
    id: string,
    data: { name?: string; role?: Role; isActive?: boolean },
  ) {
    const existing = await userRepository.findById(id);
    if (!existing || existing.userType !== UserType.STAFF) {
      throw new NotFoundError('Staff user not found');
    }

    if (existing.role === Role.ADMIN) {
      throw new ForbiddenError('Admin accounts cannot be modified via this endpoint');
    }

    if (data.role === Role.ADMIN || data.role === Role.BORROWER) {
      throw new ValidationError('Invalid role for staff user');
    }

    const updated = await userRepository.updateStaff(id, data);
    if (!updated) {
      throw new NotFoundError('Staff user not found');
    }
    return this.sanitize(updated);
  }

  private sanitize(user: {
    _id: unknown;
    name: string;
    email: string;
    role: Role;
    userType: string;
    isActive?: boolean;
    createdAt: Date;
    updatedAt: Date;
  }) {
    return {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      userType: user.userType,
      isActive: user.isActive !== false,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}

export const userService = new UserService();
