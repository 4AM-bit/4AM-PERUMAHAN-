import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, CheckCircle2, KeyRound, Lock, Save, ShieldCheck, User } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import {
  changePasswordSchema,
  profileUpdateSchema,
  type ChangePasswordFormValues,
  type ProfileUpdateFormValues,
} from '@/schemas/authSchema';
import { ROLE_LABELS } from '@/types';
import { cn } from '@/utils/cn';

export function ProfileManagementPage() {
  const { user, updateProfile, changePassword, isDemoAuth } = useAuth();

  const [profileStatus, setProfileStatus] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [passwordStatus, setPasswordStatus] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    reset: resetProfileForm,
    formState: { errors: profileErrors, isSubmitting: isSavingProfile },
  } = useForm<ProfileUpdateFormValues>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      fullName: user?.fullName ?? '',
      phone: user?.phone ?? '',
      address: user?.address ?? '',
      identityNumber: user?.identityNumber ?? '',
    },
  });

  useEffect(() => {
    if (user) {
      resetProfileForm({
        fullName: user.fullName,
        phone: user.phone,
        address: user.address,
        identityNumber: user.identityNumber ?? '',
      });
    }
  }, [user, resetProfileForm]);

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPasswordForm,
    formState: { errors: passwordErrors, isSubmitting: isChangingPassword },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      newPassword: '',
      confirmNewPassword: '',
    },
  });

  if (!user) return null;

  const onSaveProfile = async (values: ProfileUpdateFormValues) => {
    setProfileStatus(null);
    const result = await updateProfile(values);
    if (!result.success) {
      setProfileStatus({
        type: 'error',
        text: result.error ?? 'Gagal memperbarui profil.',
      });
      return;
    }
    setProfileStatus({
      type: 'success',
      text: result.message ?? 'Perubahan profil berhasil disimpan.',
    });
  };

  const onChangePassword = async (values: ChangePasswordFormValues) => {
    setPasswordStatus(null);
    const result = await changePassword(values.newPassword);
    if (!result.success) {
      setPasswordStatus({
        type: 'error',
        text: result.error ?? 'Gagal mengganti kata sandi.',
      });
      return;
    }
    resetPasswordForm();
    setPasswordStatus({
      type: 'success',
      text: result.message ?? 'Kata sandi Anda berhasil diperbarui.',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-forest">Profil & Keamanan Akun</h1>
        <p className="mt-1 text-sm text-muted">
          Kelola data diri dan kata sandi akun Anda. Informasi ini digunakan pada proses reservasi unit.
        </p>
      </div>

      {/* Account Role & Security Read-Only Card */}
      <div className="flex flex-col gap-4 rounded-2xl border border-forest/10 bg-surface p-6 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-forest text-lg font-bold text-gold">
            {user.fullName
              .split(' ')
              .map((part) => part[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-heading text-lg font-bold text-forest">{user.fullName}</h2>
              <Badge variant="gold">{ROLE_LABELS[user.role]}</Badge>
              {isDemoAuth && <Badge variant="neutral">Mode Demo</Badge>}
            </div>
            <p className="mt-0.5 text-sm text-muted">{user.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-forest/10 bg-warm-white px-3.5 py-2.5 text-xs text-muted">
          <Lock className="h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
          <span>Role diverifikasi server (read-only)</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Profile Information Form */}
        <div className="rounded-2xl border border-forest/10 bg-surface p-6 shadow-card lg:col-span-7">
          <div className="flex items-center gap-2 text-forest">
            <User className="h-5 w-5 text-emerald" aria-hidden="true" />
            <h2 className="font-heading text-lg font-bold">Data Identitas Profil</h2>
          </div>

          {profileStatus && (
            <div
              role="status"
              className={cn(
                'mt-4 flex items-start gap-2.5 rounded-xl border p-3.5 text-xs',
                profileStatus.type === 'success'
                  ? 'border-emerald/25 bg-emerald/8 text-forest'
                  : 'border-red-200 bg-red-50 text-red-700',
              )}
            >
              {profileStatus.type === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{profileStatus.text}</span>
            </div>
          )}

          <form onSubmit={handleProfileSubmit(onSaveProfile)} noValidate className="mt-5 space-y-4">
            <div>
              <label htmlFor="prof-email" className="mb-1.5 block text-xs font-semibold text-muted">
                Email Akun (Tidak dapat diubah langsung)
              </label>
              <input
                id="prof-email"
                type="email"
                value={user.email}
                disabled
                className="h-11 w-full rounded-xl border border-forest/10 bg-warm-stone/60 px-3.5 text-sm text-muted cursor-not-allowed"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="prof-name"
                  className="mb-1.5 block text-xs font-semibold text-charcoal"
                >
                  Nama Lengkap <span className="text-red-600">*</span>
                </label>
                <input
                  id="prof-name"
                  type="text"
                  {...registerProfile('fullName')}
                  className={cn(
                    'h-11 w-full rounded-xl border bg-warm-white/60 px-3.5 text-sm text-charcoal focus:bg-surface focus:outline-none focus:ring-2',
                    profileErrors.fullName
                      ? 'border-red-400 focus:ring-red-200'
                      : 'border-forest/15 focus:border-forest focus:ring-forest/15',
                  )}
                />
                {profileErrors.fullName && (
                  <p className="mt-1 text-xs text-red-600">{profileErrors.fullName.message}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="prof-phone"
                  className="mb-1.5 block text-xs font-semibold text-charcoal"
                >
                  Nomor WhatsApp <span className="text-red-600">*</span>
                </label>
                <input
                  id="prof-phone"
                  type="tel"
                  {...registerProfile('phone')}
                  className={cn(
                    'h-11 w-full rounded-xl border bg-warm-white/60 px-3.5 text-sm text-charcoal focus:bg-surface focus:outline-none focus:ring-2',
                    profileErrors.phone
                      ? 'border-red-400 focus:ring-red-200'
                      : 'border-forest/15 focus:border-forest focus:ring-forest/15',
                  )}
                />
                {profileErrors.phone && (
                  <p className="mt-1 text-xs text-red-600">{profileErrors.phone.message}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="prof-nik"
                className="mb-1.5 block text-xs font-semibold text-charcoal"
              >
                Nomor Identitas / NIK (Opsional)
              </label>
              <input
                id="prof-nik"
                type="text"
                placeholder="16 digit NIK untuk keperluan administrasi reservasi"
                {...registerProfile('identityNumber')}
                className="h-11 w-full rounded-xl border border-forest/15 bg-warm-white/60 px-3.5 text-sm text-charcoal placeholder:text-muted/65 focus:border-forest focus:bg-surface focus:outline-none focus:ring-2 focus:ring-forest/15"
              />
            </div>

            <div>
              <label
                htmlFor="prof-address"
                className="mb-1.5 block text-xs font-semibold text-charcoal"
              >
                Alamat Domisili
              </label>
              <textarea
                id="prof-address"
                rows={3}
                placeholder="Alamat lengkap sesuai domisili saat ini"
                {...registerProfile('address')}
                className="w-full rounded-xl border border-forest/15 bg-warm-white/60 p-3.5 text-sm text-charcoal placeholder:text-muted/65 focus:border-forest focus:bg-surface focus:outline-none focus:ring-2 focus:ring-forest/15"
              />
              {profileErrors.address && (
                <p className="mt-1 text-xs text-red-600">{profileErrors.address.message}</p>
              )}
            </div>

            <Button type="submit" variant="primary" size="md" disabled={isSavingProfile}>
              <Save className="h-4 w-4" aria-hidden="true" />
              {isSavingProfile ? 'Menyimpan...' : 'Simpan Perubahan Profil'}
            </Button>
          </form>
        </div>

        {/* Change Password Form */}
        <div className="rounded-2xl border border-forest/10 bg-surface p-6 shadow-card lg:col-span-5">
          <div className="flex items-center gap-2 text-forest">
            <KeyRound className="h-5 w-5 text-emerald" aria-hidden="true" />
            <h2 className="font-heading text-lg font-bold">Ubah Kata Sandi</h2>
          </div>

          {passwordStatus && (
            <div
              role="status"
              className={cn(
                'mt-4 flex items-start gap-2.5 rounded-xl border p-3.5 text-xs',
                passwordStatus.type === 'success'
                  ? 'border-emerald/25 bg-emerald/8 text-forest'
                  : 'border-red-200 bg-red-50 text-red-700',
              )}
            >
              {passwordStatus.type === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{passwordStatus.text}</span>
            </div>
          )}

          <form
            onSubmit={handlePasswordSubmit(onChangePassword)}
            noValidate
            className="mt-5 space-y-4"
          >
            <div>
              <label
                htmlFor="new-pass"
                className="mb-1.5 block text-xs font-semibold text-charcoal"
              >
                Kata Sandi Baru
              </label>
              <input
                id="new-pass"
                type="password"
                autoComplete="new-password"
                placeholder="Minimal 8 karakter (huruf & angka)"
                {...registerPassword('newPassword')}
                className={cn(
                  'h-11 w-full rounded-xl border bg-warm-white/60 px-3.5 text-sm text-charcoal focus:bg-surface focus:outline-none focus:ring-2',
                  passwordErrors.newPassword
                    ? 'border-red-400 focus:ring-red-200'
                    : 'border-forest/15 focus:border-forest focus:ring-forest/15',
                )}
              />
              {passwordErrors.newPassword && (
                <p className="mt-1 text-xs text-red-600">{passwordErrors.newPassword.message}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="confirm-new-pass"
                className="mb-1.5 block text-xs font-semibold text-charcoal"
              >
                Konfirmasi Kata Sandi Baru
              </label>
              <input
                id="confirm-new-pass"
                type="password"
                autoComplete="new-password"
                placeholder="Ulangi kata sandi baru"
                {...registerPassword('confirmNewPassword')}
                className={cn(
                  'h-11 w-full rounded-xl border bg-warm-white/60 px-3.5 text-sm text-charcoal focus:bg-surface focus:outline-none focus:ring-2',
                  passwordErrors.confirmNewPassword
                    ? 'border-red-400 focus:ring-red-200'
                    : 'border-forest/15 focus:border-forest focus:ring-forest/15',
                )}
              />
              {passwordErrors.confirmNewPassword && (
                <p className="mt-1 text-xs text-red-600">
                  {passwordErrors.confirmNewPassword.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              variant="outline"
              size="md"
              disabled={isChangingPassword}
              className="w-full"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              {isChangingPassword ? 'Memperbarui...' : 'Perbarui Kata Sandi'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
