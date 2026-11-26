import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Eye, EyeOff, LogIn, ShieldCheck } from 'lucide-react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { loginSchema, type LoginFormValues } from '@/schemas/authSchema';
import { DEMO_ACCOUNTS } from '@/services/authService';
import { isStaffRole } from '@/types';
import { cn } from '@/utils/cn';

interface LocationState {
  from?: { pathname?: string };
}

export function LoginPage() {
  const { login, isDemoAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = (location.state as LocationState | null)?.from?.pathname;

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const demoCustomer = DEMO_ACCOUNTS.find((a) => a.role === 'customer');

  const fillDemoCustomer = () => {
    if (!demoCustomer) return;
    setValue('email', demoCustomer.email, { shouldValidate: true });
    setValue('password', demoCustomer.demoPasswordHint, { shouldValidate: true });
    setServerError(null);
  };

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    const result = await login(values, 'customer');
    if (!result.success || !result.data) {
      setServerError(result.error ?? 'Gagal masuk ke akun.');
      return;
    }

    if (fromPath && !fromPath.startsWith('/login')) {
      navigate(fromPath, { replace: true });
      return;
    }

    navigate(isStaffRole(result.data.role) ? '/admin' : '/dashboard', { replace: true });
  };

  return (
    <AuthLayout
      title="Masuk ke Akun Pelanggan"
      subtitle="Akses reservasi unit Anda, unggah bukti pembayaran manual, dan pantau status verifikasi."
      portalBadge="Portal Pelanggan"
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

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div>
          <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold text-charcoal">
            Alamat Email
          </label>
          <input
            id="login-email"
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
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="login-password" className="text-xs font-semibold text-charcoal">
              Kata Sandi
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-emerald hover:text-forest"
            >
              Lupa kata sandi?
            </Link>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Masukkan kata sandi"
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

        <Button type="submit" variant="primary" size="lg" disabled={isSubmitting} className="w-full">
          <LogIn className="h-4 w-4" aria-hidden="true" />
          {isSubmitting ? 'Memverifikasi...' : 'Masuk'}
        </Button>
      </form>

      {/* Demo Mode Quick-Fill Helper (hidden automatically when Supabase is configured) */}
      {isDemoAuth && demoCustomer && (
        <div className="mt-5 rounded-xl border border-gold/40 bg-warm-white p-4">
          <p className="text-xs font-semibold text-forest">Akun Uji Mode Demo (Pelanggan)</p>
          <p className="mt-1 text-[11px] text-muted">
            Email: <code className="font-semibold text-charcoal">{demoCustomer.email}</code> • Sandi:{' '}
            <code className="font-semibold text-charcoal">{demoCustomer.demoPasswordHint}</code>
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={fillDemoCustomer}
            className="mt-3 w-full"
          >
            Isi Otomatis Akun Pelanggan Demo
          </Button>
        </div>
      )}

      <div className="mt-6 space-y-3 border-t border-forest/8 pt-5 text-center text-xs text-muted">
        <p>
          Belum memiliki akun pelanggan?{' '}
          <Link to="/register" className="font-semibold text-emerald hover:text-forest">
            Daftar Sekarang
          </Link>
        </p>
        <p>
          <Link
            to="/admin/login"
            className="inline-flex items-center gap-1 font-medium text-muted hover:text-forest"
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Masuk sebagai Administrator / Sales
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
