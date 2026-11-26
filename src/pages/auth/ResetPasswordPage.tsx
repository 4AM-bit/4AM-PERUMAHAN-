import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, CheckCircle2, Eye, EyeOff, KeyRound } from 'lucide-react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/Button';
import { buttonVariants } from '@/components/ui/buttonVariants';
import { useAuth } from '@/hooks/useAuth';
import { resetPasswordSchema, type ResetPasswordFormValues } from '@/schemas/authSchema';
import { cn } from '@/utils/cn';

export function ResetPasswordPage() {
  const { changePassword } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const onSubmit = async (values: ResetPasswordFormValues) => {
    setServerError(null);
    setSuccessMessage(null);
    const result = await changePassword(values.password);
    if (!result.success) {
      setServerError(result.error ?? 'Gagal mengatur ulang kata sandi.');
      return;
    }
    setSuccessMessage(result.message ?? 'Kata sandi baru Anda telah disimpan.');
  };

  return (
    <AuthLayout
      title="Atur Ulang Kata Sandi"
      subtitle="Buat kata sandi baru yang kuat (minimal 8 karakter kombinasi huruf dan angka)."
      portalBadge="Reset Kata Sandi"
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

      {successMessage ? (
        <div className="space-y-5">
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-emerald/25 bg-emerald/8 p-4 text-sm text-forest"
          >
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald" aria-hidden="true" />
            <p className="leading-relaxed">{successMessage}</p>
          </div>
          <Link
            to="/login"
            className={buttonVariants({ variant: 'primary', size: 'md', className: 'w-full' })}
          >
            Masuk dengan Kata Sandi Baru
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="reset-password"
              className="mb-1.5 block text-xs font-semibold text-charcoal"
            >
              Kata Sandi Baru
            </label>
            <div className="relative">
              <input
                id="reset-password"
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
              htmlFor="reset-confirm"
              className="mb-1.5 block text-xs font-semibold text-charcoal"
            >
              Konfirmasi Kata Sandi Baru
            </label>
            <input
              id="reset-confirm"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Ulangi kata sandi baru"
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

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isSubmitting}
            className="w-full"
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            {isSubmitting ? 'Menyimpan...' : 'Simpan Kata Sandi Baru'}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
