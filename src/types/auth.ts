import type { UserRole } from './property';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  address: string;
  identityNumber?: string;
  role: UserRole;
  createdAt: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}

export interface ProfileUpdatePayload {
  fullName: string;
  phone: string;
  address: string;
  identityNumber?: string;
}

export interface AuthActionResult<T = void> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export const STAFF_ROLES: readonly UserRole[] = ['sales', 'admin', 'super_admin'] as const;

export function isStaffRole(role: UserRole): boolean {
  return STAFF_ROLES.includes(role);
}

export const ROLE_LABELS: Record<UserRole, string> = {
  customer: 'Pelanggan',
  sales: 'Sales',
  admin: 'Administrator',
  super_admin: 'Super Administrator',
};
