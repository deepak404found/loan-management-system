import { Role } from '../constants/enums.js';
import { Permission } from './permissions.js';
import { RolePermissions } from './rolePermissions.js';

export function hasPermission(role: Role, required: Permission): boolean {
  const perms = RolePermissions[role];
  if (!perms) return false;
  return perms.includes('*') || perms.includes(required);
}

export function hasAnyPermission(role: Role, required: Permission[]): boolean {
  return required.some((p) => hasPermission(role, p));
}
