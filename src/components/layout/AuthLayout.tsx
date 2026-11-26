import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/hooks/useAuth';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  portalBadge?: string;
  children: ReactNode;
  variant?: 'customer' | 'admin';
}

export function AuthLayout({
  title,
  subtitle,
  portalBadge,
  children,
  variant = 'customer',
}: AuthLayoutProps) {
  const { isDemoAuth } = useAuth();

  return (
    <div className="min-h-screen bg-warm-white lg:grid lg:grid-cols-12">
      {/* Left Editorial Brand Panel */}
      <aside className="relative hidden overflow-hidden bg-forest-dark text-warm-white lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:p-10 xl:p-12">
        <img
          src={
            variant === 'admin'
              ? '/images/project-green-valley.jpg'
              : '/images/project-emerald-hills.jpg'
          }
          alt="Kawasan hunian 4 AM PERUMAHAN"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-forest-dark/90 via-forest/85 to-forest-dark/95"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <Link to="/" aria-label="Kembali ke Beranda 4 AM PERUMAHAN">
            <BrandLogo variant="light" />
          </Link>
        </div>

        <div className="relative z-10 space-y-6">
          <Badge variant="gold" className="border-gold/40 bg-forest-dark/70 text-gold">
            {variant === 'admin' ? 'Portal Internal & Manajemen' : 'Portal Pelanggan Resmi'}
          </Badge>
          <h2 className="font-heading text-3xl font-extrabold leading-tight text-white">
            {variant === 'admin'
              ? 'Kelola Proyek, Unit, dan Verifikasi Pembayaran dengan Aman.'
              : 'Pantau Reservasi Unit & Progres Pembayaran dari Satu Tempat.'}
          </h2>
          <p className="text-sm leading-relaxed text-white/75">
            {variant === 'admin'
              ? 'Akses berbasis peran (RBAC) memastikan setiap aktivitas tim sales, administrator, dan super administrator tercatat dan terlindungi.'
              : 'Setiap pemesanan unit dilengkapi sistem penguncian otomatis dan verifikasi bukti transfer transparan dari tim resmi developer.'}
          </p>

          <ul className="space-y-3 border-t border-white/12 pt-6 text-xs text-white/80">
            <li className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <span>Autentikasi Supabase Auth & Proteksi Hak Akses (RBAC)</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Lock className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <span>Role divalidasi sisi server, tidak dapat dimodifikasi pengguna</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <span>Privasi dokumen & bukti pembayaran terenkripsi</span>
            </li>
          </ul>
        </div>

        <p className="relative z-10 text-xs text-white/55">
          © {new Date().getFullYear()} 4 AM PERUMAHAN Property Developer
        </p>
      </aside>

      {/* Right Form Panel */}
      <main className="flex min-h-screen flex-col justify-between px-4 py-8 sm:px-8 lg:col-span-7 lg:px-14 lg:py-10">
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald hover:text-forest"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Kembali ke Beranda
          </Link>
          <div className="lg:hidden">
            <BrandLogo variant="dark" />
          </div>
          {isDemoAuth && (
            <Badge variant="gold" className="hidden sm:inline-flex">
              Mode Demo Auth
            </Badge>
          )}
        </div>

        <div className="mx-auto my-8 w-full max-w-md">
          {portalBadge && (
            <Badge variant={variant === 'admin' ? 'forest' : 'emerald'} className="mb-3">
              {portalBadge}
            </Badge>
          )}
          <h1 className="font-heading text-2xl font-extrabold text-forest sm:text-3xl">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">{subtitle}</p>

          <div className="mt-6 rounded-2xl border border-forest/10 bg-surface p-6 shadow-card sm:p-8">
            {children}
          </div>
        </div>

        <div className="text-center text-xs text-muted">
          Butuh bantuan akses akun?{' '}
          <Link to="/kontak" className="font-semibold text-emerald hover:text-forest">
            Hubungi Tim Layanan 4 AM PERUMAHAN
          </Link>
        </div>
      </main>
    </div>
  );
}
