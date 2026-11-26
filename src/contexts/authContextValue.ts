import { createContext } from 'react';
import type {
  AuthActionResult,
  LoginPayload,
  ProfileUpdatePayload,
  RegisterPayload,
  UserProfile,
} from '@/types';

export interface AuthContextValue {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isDemoAuth: boolean;
  login: (
    payload: LoginPayload,
    portal: 'customer' | 'admin',
  ) => Promise<AuthActionResult<UserProfile>>;
  register: (payload: RegisterPayload) => Promise<AuthActionResult<UserProfile>>;
  logout: () => Promise<void>;
  updateProfile: (payload: ProfileUpdatePayload) => Promise<AuthActionResult<UserProfile>>;
  sendPasswordReset: (email: string) => Promise<AuthActionResult>;
  changePassword: (newPassword: string) => Promise<AuthActionResult>;
  refreshProfile: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
