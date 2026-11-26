import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, CheckCircle2, Eye, EyeOff, UserPlus } from 'lucide-react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { registerSchema, type RegisterFormValues } from '@/schemas/authSchema';
import { cn } from '@/utils/cn';

export function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      agreeTerms: false,
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    setSuccessMessage(null);

    const result = await registerUser({
      fullName: values.fullName,
      email: values.email,
      phone: values.phone,
      password: values.password,
    });

    if (!result.success) {
      setServerError(result.error ?? 'Pendaftaran gagal. Silakan coba lagi.');
      return;
    }

    if (result.data) {
      navigate('/dashboard', { replace: true });
      return;
    }

    setSuccessMessage(
      result.message ?? 'Akun berhasil dibuat. Silakan cek email Anda untuk verifikasi.',
    );
  };

  return (
    <AuthLayout
      title="Daftar Akun Pelanggan"
      subtitle="Buat akun untuk melakukan reservasi unit rumah, menyimpan dokumen, dan melacak verifikasi pembayaran."
      portalBadge="Registrasi Pelanggan"
      variant="customer"
    >
      {serverError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald/30 bg-emerald/8 p-4 text-xs text-forest"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
          <span>{successMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div>
          <label htmlFor="reg-name" className="mb-1.5 block text-xs font-semibold text-charcoal">
            Nama Lengkap <span className="text-red-600">*</span>
          </label>
          <input
            id="reg-name"
            type="text"
            autoComplete="name"
            placeholder="Sesuai KTP"
            {...register('fullName')}
            className={cn(
              'h-11 w-full rounded-xl border bg-warm-white/60 px-3.5 text-sm text-charcoal placeholder:text-muted/65 focus:bg-surface focus:outline-none focus:ring-2',
              errors.fullName
                ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                : 'border-forest/15 focus:border-forest focus:ring-forest/15',
            )}
          />
          {errors.fullName && (
            <p className="mt-1.5 text-xs text-red-600">{errors.fullName.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="reg-email" className="mb-1.5 block text-xs font-semibold text-charcoal">
            Alamat Email <span className="text-red-600">*</span>
          </label>
          <input
            id="reg-email"
            type="email"
            autoComplete="email"
            placeholder="nama@email.com"
            {...register('email')}
            className={cn(
              'h-11 w-full rounded-xl border bg-warm-white/60 px-3.5 text-sm text-charcoal placeholder:text-muted/65 focus:bg-surface focus:outline-none focus:ring-2',
              errors.email
                ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                : 'border-forest/15 focus:border-forest focus:ring-forest/15',
            )}
          />
          {errors.email && <p className="mt-1.5 text-xs text-red-600">{errors.email.message}</p>}
        </div>

        <div>
          <label htmlFor="reg-phone" className="mb-1.5 block text-xs font-semibold text-charcoal">
            Nomor WhatsApp <span className="text-red-600">*</span>
          </label>
          <input
            id="reg-phone"
            type="tel"
            autoComplete="tel"
            placeholder="0812-3456-7890"
            {...register('phone')}
            className={cn(
              'h-11 w-full rounded-xl border bg-warm-white/60 px-3.5 text-sm text-charcoal placeholder:text-muted/65 focus:bg-surface focus:outline-none focus:ring-2',
              errors.phone
                ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                : 'border-forest/15 focus:border-forest focus:ring-forest/15',
            )}
          />
          {errors.phone && <p className="mt-1.5 text-xs text-red-600">{errors.phone.message}</p>}
        </div>

        <div>
          <label
            htmlFor="reg-password"
            className="mb-1.5 block text-xs font-semibold text-charcoal"
          >
            Kata Sandi <span className="text-red-600">*</span>
          </label>
          <div className="relative">
            <input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Minimal 8 karakter (huruf & angka)"
              {...register('password')}
              className={cn(
                'h-11 w-full rounded-xl border bg-warm-white/60 pr-10 pl-3.5 text-sm text-charcoal placeholder:text-muted/65 focus:bg-surface focus:outline-none focus:ring-2',
                errors.password
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                  : 'border-forest/15 focus:border-forest focus:ring-forest/15',
              )}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-muted hover:text-forest cursor-pointer"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1.5 text-xs text-red-600">{errors.password.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-confirm-password"
            className="mb-1.5 block text-xs font-semibold text-charcoal"
          >
            Konfirmasi Kata Sandi <span className="text-red-600">*</span>
          </label>
          <input
            id="reg-confirm-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Ulangi kata sandi"
            {...register('confirmPassword')}
            className={cn(
              'h-11 w-full rounded-xl border bg-warm-white/60 px-3.5 text-sm text-charcoal placeholder:text-muted/65 focus:bg-surface focus:outline-none focus:ring-2',
              errors.confirmPassword
                ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                : 'border-forest/15 focus:border-forest focus:ring-forest/15',
            )}
          />
          {errors.confirmPassword && (
            <p className="mt-1.5 text-xs text-red-600">{errors.confirmPassword.message}</p>
          )}
        </div>

        <div>
          <label className="flex items-start gap-2.5 text-xs text-muted cursor-pointer">
            <input
              type="checkbox"
              {...register('agreeTerms')}
              className="mt-0.5 h-4 w-4 rounded border-forest/25 text-forest focus:ring-forest"
            />
            <span>
              Saya menyetujui kebijakan privasi dan ketentuan reservasi properti dari{' '}
              <strong className="text-forest">4 AM PERUMAHAN</strong>.
            </span>
          </label>
          {errors.agreeTerms && (
            <p className="mt-1.5 text-xs text-red-600">{errors.agreeTerms.message}</p>
          )}
        </div>

        <Button type="submit" variant="primary" size="lg" disabled={isSubmitting} className="w-full">
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          {isSubmitting ? 'Mendaftarkan Akun...' : 'Buat Akun Pelanggan'}
        </Button>
      </form>

      <div className="mt-6 border-t border-forest/8 pt-5 text-center text-xs text-muted">
        Sudah memiliki akun?{' '}
        <Link to="/login" className="font-semibold text-emerald hover:text-forest">
          Masuk di sini
        </Link>
      </div>
    </AuthLayout>
  );
}
