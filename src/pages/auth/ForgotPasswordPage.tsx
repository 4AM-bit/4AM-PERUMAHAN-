import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/Button';
import { buttonVariants } from '@/components/ui/buttonVariants';
import { useAuth } from '@/hooks/useAuth';
import { forgotPasswordSchema, type ForgotPasswordFormValues } from '@/schemas/authSchema';
import { cn } from '@/utils/cn';

export function ForgotPasswordPage() {
  const { sendPasswordReset, isDemoAuth } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setServerError(null);
    setSuccessMessage(null);
    const result = await sendPasswordReset(values.email);
    if (!result.success) {
      setServerError(result.error ?? 'Gagal memproses permintaan pemulihan kata sandi.');
      return;
    }
    setSuccessMessage(
      result.message ?? 'Tautan pemulihan kata sandi telah dikirimkan ke email Anda.',
    );
  };

  return (
    <AuthLayout
      title="Lupa Kata Sandi"
      subtitle="Masukkan email akun Anda yang terdaftar. Kami akan mengirimkan tautan untuk mengatur ulang kata sandi."
      portalBadge="Pemulihan Akun"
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

          {isDemoAuth && (
            <Link
              to="/reset-password"
              className={buttonVariants({ variant: 'primary', size: 'md', className: 'w-full' })}
            >
              Lanjut ke Halaman Reset Kata Sandi (Demo)
            </Link>
          )}

          <Link
            to="/login"
            className={buttonVariants({ variant: 'outline', size: 'md', className: 'w-full' })}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke Halaman Masuk
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="forgot-email"
              className="mb-1.5 block text-xs font-semibold text-charcoal"
            >
              Alamat Email Terdaftar
            </label>
            <input
              id="forgot-email"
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

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isSubmitting}
            className="w-full"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            {isSubmitting ? 'Mengirim Tautan...' : 'Kirim Tautan Reset'}
          </Button>
        </form>
      )}

      <div className="mt-6 border-t border-forest/8 pt-5 text-center text-xs text-muted">
        Ingat kata sandi Anda?{' '}
        <Link to="/login" className="font-semibold text-emerald hover:text-forest">
          Kembali Masuk
        </Link>
      </div>
    </AuthLayout>
  );
}
