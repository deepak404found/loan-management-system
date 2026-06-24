import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { Role, UserType } from '../../shared/constants/enums.js';
import { ConflictError, UnauthorizedError } from '../../shared/errors/index.js';
import { authRepository } from './auth.repository.js';

export class AuthService {
  async register(name: string, email: string, password: string) {
    const existing = await authRepository.findByEmail(email);
    if (existing) {
      throw new ConflictError('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await authRepository.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      userType: UserType.BORROWER,
      role: Role.BORROWER,
    });

    const token = this.generateToken(user);
    return {
      token,
      user: this.sanitizeUser(user),
    };
  }

  async login(email: string, password: string) {
    const user = await authRepository.findByEmail(email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    if (user.isActive === false) {
      throw new UnauthorizedError('Account is deactivated');
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const token = this.generateToken(user);
    return {
      token,
      user: this.sanitizeUser(user),
    };
  }

  private generateToken(user: { _id: unknown; email: string; name: string; role: Role; userType: UserType }) {
    return jwt.sign(
      {
        id: String(user._id),
        email: user.email,
        name: user.name,
        role: user.role,
        userType: user.userType,
      },
      env.JWT_SECRET,
      { expiresIn: '24h' },
    );
  }

  private sanitizeUser(user: { _id: unknown; name: string; email: string; role: Role; userType: UserType }) {
    return {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      userType: user.userType,
    };
  }
}

export const authService = new AuthService();
