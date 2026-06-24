import { Request } from 'express';
import { Role } from '../constants/enums.js';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  userType: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}
