import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { loginSchema, type LoginFormValues } from '@/schemas/authSchema';
import { DEMO_ACCOUNTS, type DemoAccountDescriptor } from '@/services/authService';
import { cn } from '@/utils/cn';

export function AdminLoginPage() {
  const { login, isDemoAuth } = useAuth();
  const navigate = useNavigate();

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

  const staffDemoAccounts = DEMO_ACCOUNTS.filter((acc) => acc.role !== 'customer');

  const fillDemoStaff = (account: DemoAccountDescriptor) => {
    setValue('email', account.email, { shouldValidate: true });
    setValue('password', account.demoPasswordHint, { shouldValidate: true });
    setServerError(null);
  };

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    const result = await login(values, 'admin');
    if (!result.success) {
      setServerError(result.error ?? 'Gagal masuk ke portal administrator.');
      return;
    }
    navigate('/admin', { replace: true });
  };

  return (
    <AuthLayout
      title="Portal Administrator & Sales"
      subtitle="Khusus akun Sales, Administrator, dan Super Administrator terotorisasi. Akun pelanggan tidak diizinkan masuk di halaman ini."
      portalBadge="Akses Internal RBAC"
      variant="admin"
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
          <label htmlFor="admin-email" className="mb-1.5 block text-xs font-semibold text-charcoal">
            Email Staf / Administrator
          </label>
          <input
            id="admin-email"
            type="email"
            autoComplete="email"
            placeholder="admin@perumahan.id"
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
            <label htmlFor="admin-password" className="text-xs font-semibold text-charcoal">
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
              id="admin-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Masukkan kata sandi internal"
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
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          {isSubmitting ? 'Memverifikasi Hak Akses...' : 'Masuk Portal Administrator'}
        </Button>
      </form>

      {/* Demo Staff Quick Fill */}
      {isDemoAuth && (
        <div className="mt-5 rounded-xl border border-gold/40 bg-warm-white p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-forest">
            <Lock className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
            <span>Akun Uji Mode Demo (Pilih Role Internal)</span>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {staffDemoAccounts.map((acc) => (
              <button
                key={acc.id}
                type="button"
                onClick={() => fillDemoStaff(acc)}
                className="rounded-lg border border-forest/15 bg-surface px-2.5 py-2 text-left transition-colors hover:border-forest hover:bg-forest/5 cursor-pointer"
              >
                <p className="text-xs font-bold text-forest">{acc.label}</p>
                <p className="truncate text-[10px] text-muted">{acc.demoPasswordHint}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 border-t border-forest/8 pt-5 text-center text-xs text-muted">
        Anda calon pembeli / pelanggan?{' '}
        <Link to="/login" className="font-semibold text-emerald hover:text-forest">
          Masuk ke Portal Pelanggan
        </Link>
      </div>
    </AuthLayout>
  );
}
