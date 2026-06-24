import { z } from 'zod';
import { Role } from '../shared/constants/enums.js';
import { STAFF_EXECUTIVE_ROLES } from '../shared/rbac/permissions.js';

const executiveRole = z.enum([
  Role.SALES,
  Role.SANCTION,
  Role.DISBURSEMENT,
  Role.COLLECTION,
]);

export const createStaffUserSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: executiveRole,
});

export const updateStaffUserSchema = z
  .object({
    name: z.string().min(1).optional(),
    role: executiveRole.optional(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required',
  });

export const userIdParamSchema = z.object({
  id: z.string().min(1),
});
