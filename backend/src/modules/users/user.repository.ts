import { Types } from 'mongoose';
import { UserType } from '../../shared/constants/enums.js';
import { IUser, User } from '../auth/user.model.js';

export class UserRepository {
  async findStaffUsers(): Promise<IUser[]> {
    return User.find({ userType: UserType.STAFF })
      .select('-password')
      .sort({ createdAt: -1 });
  }

  async findById(id: string): Promise<IUser | null> {
    return User.findById(id);
  }

  async createStaff(data: {
    name: string;
    email: string;
    password: string;
    role: string;
    createdBy: string;
  }): Promise<IUser> {
    return User.create({
      name: data.name,
      email: data.email.toLowerCase(),
      password: data.password,
      userType: UserType.STAFF,
      role: data.role,
      isActive: true,
      createdBy: new Types.ObjectId(data.createdBy),
    });
  }

  async updateStaff(
    id: string,
    data: Partial<Pick<IUser, 'name' | 'role' | 'isActive'>>,
  ): Promise<IUser | null> {
    return User.findOneAndUpdate(
      { _id: id, userType: UserType.STAFF },
      { $set: data },
      { new: true },
    ).select('-password');
  }

  async countActiveAdmins(): Promise<number> {
    return User.countDocuments({
      role: 'ADMIN',
      $or: [{ isActive: true }, { isActive: { $exists: false } }],
    });
  }
}

export const userRepository = new UserRepository();
