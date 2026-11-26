import { isSupabaseConfigured, supabase } from '@/lib/supabase/client';
import type {
  AuthActionResult,
  LoginPayload,
  ProfileUpdatePayload,
  RegisterPayload,
  UserProfile,
  UserRole,
} from '@/types';
import { isStaffRole } from '@/types';

const DEMO_SESSION_KEY = 'perumahan_demo_session_id';
const DEMO_PROFILES_KEY = 'perumahan_demo_profiles_v1';

/**
 * Demo accounts used ONLY when VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are not yet configured.
 * Passwords are NEVER stored in browser storage; validation is performed against demo test credentials in-memory.
 */
export interface DemoAccountDescriptor {
  id: string;
  email: string;
  demoPasswordHint: string;
  fullName: string;
  phone: string;
  address: string;
  role: UserRole;
  label: string;
}

export const DEMO_ACCOUNTS: DemoAccountDescriptor[] = [
  {
    id: 'demo-customer-01',
    email: 'pelanggan@demo.perumahan.id',
    demoPasswordHint: 'Demo1234',
    fullName: 'Raka Pratama',
    phone: '0812-8899-1122',
    address: 'Jl. Melati Indah No. 14, Tangerang Selatan',
    role: 'customer',
    label: 'Pelanggan (Customer)',
  },
  {
    id: 'demo-sales-01',
    email: 'sales@demo.perumahan.id',
    demoPasswordHint: 'Sales1234',
    fullName: 'Dina Kusuma',
    phone: '0813-7744-5566',
    address: 'Kantor Pemasaran BSD City',
    role: 'sales',
    label: 'Tim Sales',
  },
  {
    id: 'demo-admin-01',
    email: 'admin@demo.perumahan.id',
    demoPasswordHint: 'Admin1234',
    fullName: 'Andi Wijaya',
    phone: '0811-2233-4455',
    address: 'Kantor Pusat 4 AM PERUMAHAN',
    role: 'admin',
    label: 'Administrator',
  },
  {
    id: 'demo-superadmin-01',
    email: 'superadmin@demo.perumahan.id',
    demoPasswordHint: 'Super1234',
    fullName: 'Hendra Gunawan',
    phone: '0811-9988-7766',
    address: 'Kantor Pusat 4 AM PERUMAHAN',
    role: 'super_admin',
    label: 'Super Administrator',
  },
];

const DEFAULT_DEMO_PROFILES: UserProfile[] = DEMO_ACCOUNTS.map((acc) => ({
  id: acc.id,
  email: acc.email,
  fullName: acc.fullName,
  phone: acc.phone,
  address: acc.address,
  identityNumber: '',
  role: acc.role,
  createdAt: '2026-01-15T08:00:00.000Z',
}));

function readDemoProfiles(): UserProfile[] {
  try {
    const raw = localStorage.getItem(DEMO_PROFILES_KEY);
    if (!raw) return [...DEFAULT_DEMO_PROFILES];
    const parsed = JSON.parse(raw) as UserProfile[];
    if (!Array.isArray(parsed) || parsed.length === 0) return [...DEFAULT_DEMO_PROFILES];
    // Preserve immutable roles for built-in demo accounts even if localStorage is tampered with
    return parsed.map((profile) => {
      const builtIn = DEMO_ACCOUNTS.find((a) => a.id === profile.id);
      return {
        ...profile,
        role: builtIn ? builtIn.role : 'customer',
      };
    });
  } catch {
    return [...DEFAULT_DEMO_PROFILES];
  }
}

function writeDemoProfiles(profiles: UserProfile[]): void {
  try {
    localStorage.setItem(DEMO_PROFILES_KEY, JSON.stringify(profiles));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts
  }
}

function isValidRole(value: unknown): value is UserRole {
  return value === 'customer' || value === 'sales' || value === 'admin' || value === 'super_admin';
}

/**
 * Fetches authenticated user profile strictly from Supabase `profiles` table.
 * SECURITY: Never derives admin privileges from client-writable `user_metadata`.
 */
async function fetchSupabaseProfile(userId: string, fallbackEmail: string): Promise<UserProfile> {
  if (!supabase) {
    throw new Error('Supabase client belum dikonfigurasi.');
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('id, email, full_name, phone, address, identity_number, role, created_at')
    .eq('id', userId)
    .maybeSingle();

  if (error || !data) {
    return {
      id: userId,
      email: fallbackEmail,
      fullName: fallbackEmail.split('@')[0] || 'Pengguna',
      phone: '',
      address: '',
      identityNumber: '',
      // Safe least-privilege fallback if profile row has not been provisioned yet
      role: 'customer',
      createdAt: new Date().toISOString(),
    };
  }

  return {
    id: data.id as string,
    email: (data.email as string) || fallbackEmail,
    fullName: (data.full_name as string) || fallbackEmail.split('@')[0] || 'Pengguna',
    phone: (data.phone as string) || '',
    address: (data.address as string) || '',
    identityNumber: (data.identity_number as string) || '',
    role: isValidRole(data.role) ? data.role : 'customer',
    createdAt: (data.created_at as string) || new Date().toISOString(),
  };
}

export async function getCurrentSessionProfile(): Promise<UserProfile | null> {
  if (isSupabaseConfigured && supabase) {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) return null;
    return fetchSupabaseProfile(session.user.id, session.user.email ?? '');
  }

  // Demo Mode session restoration
  const activeId = localStorage.getItem(DEMO_SESSION_KEY);
  if (!activeId) return null;
  const profiles = readDemoProfiles();
  return profiles.find((p) => p.id === activeId) ?? null;
}

export async function signInWithEmail(
  payload: LoginPayload,
  options: { portal: 'customer' | 'admin' },
): Promise<AuthActionResult<UserProfile>> {
  const normalizedEmail = payload.email.trim().toLowerCase();

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password: payload.password,
    });

    if (error || !data.user) {
      return {
        success: false,
        error: 'Email atau kata sandi tidak valid. Silakan periksa kembali.',
      };
    }

    const profile = await fetchSupabaseProfile(data.user.id, data.user.email ?? normalizedEmail);

    if (options.portal === 'admin' && !isStaffRole(profile.role)) {
      await supabase.auth.signOut();
      return {
        success: false,
        error:
          'Akun ini tidak memiliki hak akses portal administrator. Silakan masuk melalui halaman Login Pelanggan.',
      };
    }

    return { success: true, data: profile };
  }

  // Demo Mode authentication
  await new Promise((resolve) => setTimeout(resolve, 350));

  const builtInAccount = DEMO_ACCOUNTS.find((acc) => acc.email.toLowerCase() === normalizedEmail);
  const profiles = readDemoProfiles();
  const matchedProfile = profiles.find((p) => p.email.toLowerCase() === normalizedEmail);

  if (!matchedProfile) {
    return {
      success: false,
      error:
        'Email tidak ditemukan di Mode Demo. Gunakan akun uji yang tersedia atau daftar akun pelanggan baru.',
    };
  }

  if (builtInAccount && payload.password !== builtInAccount.demoPasswordHint) {
    return {
      success: false,
      error: `Kata sandi tidak sesuai untuk akun uji ini (gunakan: ${builtInAccount.demoPasswordHint}).`,
    };
  }

  if (options.portal === 'admin' && !isStaffRole(matchedProfile.role)) {
    return {
      success: false,
      error:
        'Akses ditolak: akun pelanggan tidak diizinkan masuk melalui Portal Administrator.',
    };
  }

  localStorage.setItem(DEMO_SESSION_KEY, matchedProfile.id);
  return { success: true, data: matchedProfile };
}

export async function registerCustomerAccount(
  payload: RegisterPayload,
): Promise<AuthActionResult<UserProfile>> {
  const normalizedEmail = payload.email.trim().toLowerCase();

  if (isSupabaseConfigured && supabase) {
    // SECURITY: Never send a role field from client registration; DB trigger assigns 'customer'.
    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password: payload.password,
      options: {
        data: {
          full_name: payload.fullName.trim(),
          phone: payload.phone.trim(),
        },
      },
    });

    if (error) {
      return {
        success: false,
        error: error.message || 'Gagal membuat akun. Silakan coba lagi.',
      };
    }

    if (!data.user) {
      return {
        success: false,
        error: 'Pendaftaran tidak dapat diproses saat ini.',
      };
    }

    if (!data.session) {
      return {
        success: true,
        message:
          'Akun berhasil dibuat! Silakan cek kotak masuk email Anda untuk verifikasi sebelum masuk.',
      };
    }

    const profile = await fetchSupabaseProfile(data.user.id, normalizedEmail);
    return { success: true, data: profile };
  }

  // Demo Mode registration (strictly assigns 'customer' role)
  await new Promise((resolve) => setTimeout(resolve, 400));

  const profiles = readDemoProfiles();
  const exists = profiles.some((p) => p.email.toLowerCase() === normalizedEmail);
  if (exists) {
    return {
      success: false,
      error: 'Email tersebut sudah terdaftar. Silakan masuk menggunakan akun Anda.',
    };
  }

  const newProfile: UserProfile = {
    id: `demo-cust-${Date.now()}`,
    email: normalizedEmail,
    fullName: payload.fullName.trim(),
    phone: payload.phone.trim(),
    address: '',
    identityNumber: '',
    role: 'customer',
    createdAt: new Date().toISOString(),
  };

  writeDemoProfiles([...profiles, newProfile]);
  localStorage.setItem(DEMO_SESSION_KEY, newProfile.id);

  return {
    success: true,
    data: newProfile,
    message: 'Akun pelanggan berhasil dibuat pada Mode Demo.',
  };
}

export async function signOutAccount(): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.auth.signOut();
    return;
  }
  localStorage.removeItem(DEMO_SESSION_KEY);
}

export async function requestPasswordReset(email: string): Promise<AuthActionResult> {
  const normalizedEmail = email.trim().toLowerCase();

  if (isSupabaseConfigured && supabase) {
    const redirectTo = `${window.location.origin}/reset-password`;
    const { error } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
      redirectTo,
    });

    if (error) {
      return {
        success: false,
        error: error.message || 'Gagal mengirim tautan pemulihan kata sandi.',
      };
    }

    return {
      success: true,
      message:
        'Jika email terdaftar, tautan pemulihan kata sandi telah dikirimkan ke kotak masuk Anda.',
    };
  }

  await new Promise((resolve) => setTimeout(resolve, 350));
  return {
    success: true,
    message:
      'Mode Demo: Tautan reset kata sandi telah disimulasikan. Anda dapat mencoba halaman Reset Password secara langsung.',
  };
}

export async function updateAccountPassword(newPassword: string): Promise<AuthActionResult> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      return {
        success: false,
        error: error.message || 'Gagal memperbarui kata sandi.',
      };
    }
    return { success: true, message: 'Kata sandi Anda berhasil diperbarui.' };
  }

  await new Promise((resolve) => setTimeout(resolve, 350));
  return {
    success: true,
    message: 'Kata sandi berhasil diperbarui (simulasi Mode Demo).',
  };
}

export async function updateUserProfile(
  userId: string,
  payload: ProfileUpdatePayload,
): Promise<AuthActionResult<UserProfile>> {
  if (isSupabaseConfigured && supabase) {
    // SECURITY: Explicitly update only non-privileged profile fields; NEVER touch `role`.
    const { data, error } = await supabase
      .from('profiles')
      .update({
        full_name: payload.fullName.trim(),
        phone: payload.phone.trim(),
        address: payload.address.trim(),
        identity_number: payload.identityNumber?.trim() || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId)
      .select('id, email, full_name, phone, address, identity_number, role, created_at')
      .single();

    if (error || !data) {
      return {
        success: false,
        error: error?.message || 'Gagal menyimpan perubahan profil.',
      };
    }

    return {
      success: true,
      data: {
        id: data.id as string,
        email: data.email as string,
        fullName: data.full_name as string,
        phone: (data.phone as string) || '',
        address: (data.address as string) || '',
        identityNumber: (data.identity_number as string) || '',
        role: isValidRole(data.role) ? data.role : 'customer',
        createdAt: data.created_at as string,
      },
      message: 'Profil berhasil diperbarui.',
    };
  }

  // Demo Mode profile update (preserves existing role immutably)
  await new Promise((resolve) => setTimeout(resolve, 300));
  const profiles = readDemoProfiles();
  const idx = profiles.findIndex((p) => p.id === userId);
  if (idx === -1) {
    return { success: false, error: 'Profil pengguna tidak ditemukan.' };
  }

  const updated: UserProfile = {
    ...profiles[idx],
    fullName: payload.fullName.trim(),
    phone: payload.phone.trim(),
    address: payload.address.trim(),
    identityNumber: payload.identityNumber?.trim() || '',
  };

  profiles[idx] = updated;
  writeDemoProfiles(profiles);

  return {
    success: true,
    data: updated,
    message: 'Perubahan profil berhasil disimpan.',
  };
}
