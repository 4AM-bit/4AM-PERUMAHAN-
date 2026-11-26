import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { isSupabaseConfigured, supabase } from '@/lib/supabase/client';
import {
  getCurrentSessionProfile,
  registerCustomerAccount,
  requestPasswordReset,
  signInWithEmail,
  signOutAccount,
  updateAccountPassword,
  updateUserProfile,
} from '@/services/authService';
import type {
  AuthActionResult,
  LoginPayload,
  ProfileUpdatePayload,
  RegisterPayload,
  UserProfile,
} from '@/types';
import { AuthContext, type AuthContextValue } from './authContextValue';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isDemoAuth = !isSupabaseConfigured;

  const refreshProfile = useCallback(async () => {
    try {
      const profile = await getCurrentSessionProfile();
      setUser(profile);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshProfile();

    if (isSupabaseConfigured && supabase) {
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!session?.user) {
          setUser(null);
          setIsLoading(false);
          return;
        }
        void refreshProfile();
      });

      return () => {
        subscription.unsubscribe();
      };
    }

    return undefined;
  }, [refreshProfile]);

  const login = useCallback(
    async (
      payload: LoginPayload,
      portal: 'customer' | 'admin',
    ): Promise<AuthActionResult<UserProfile>> => {
      const result = await signInWithEmail(payload, { portal });
      if (result.success && result.data) {
        setUser(result.data);
      }
      return result;
    },
    [],
  );

  const register = useCallback(
    async (payload: RegisterPayload): Promise<AuthActionResult<UserProfile>> => {
      const result = await registerCustomerAccount(payload);
      if (result.success && result.data) {
        setUser(result.data);
      }
      return result;
    },
    [],
  );

  const logout = useCallback(async () => {
    await signOutAccount();
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    async (payload: ProfileUpdatePayload): Promise<AuthActionResult<UserProfile>> => {
      if (!user) {
        return { success: false, error: 'Anda belum masuk ke akun.' };
      }
      const result = await updateUserProfile(user.id, payload);
      if (result.success && result.data) {
        setUser(result.data);
      }
      return result;
    },
    [user],
  );

  const sendPasswordReset = useCallback(async (email: string) => {
    return requestPasswordReset(email);
  }, []);

  const changePassword = useCallback(async (newPassword: string) => {
    return updateAccountPassword(newPassword);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      isDemoAuth,
      login,
      register,
      logout,
      updateProfile,
      sendPasswordReset,
      changePassword,
      refreshProfile,
    }),
    [
      user,
      isLoading,
      isDemoAuth,
      login,
      register,
      logout,
      updateProfile,
      sendPasswordReset,
      changePassword,
      refreshProfile,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
