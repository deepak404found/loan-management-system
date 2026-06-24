import { User, IUser } from './user.model.js';

export class AuthRepository {
  async findByEmail(email: string): Promise<IUser | null> {
    return User.findOne({ email: email.toLowerCase() });
  }

  async create(data: {
    name: string;
    email: string;
    password: string;
    userType: string;
    role: string;
  }): Promise<IUser> {
    return User.create(data);
  }
}

export const authRepository = new AuthRepository();
