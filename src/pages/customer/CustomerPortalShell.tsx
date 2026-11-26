import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  BookmarkCheck,
  CreditCard,
  Home,
  LayoutDashboard,
  LogOut,
  User,
} from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { DemoModeBanner } from '@/components/common/DemoModeBanner';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { ROLE_LABELS } from '@/types';
import { cn } from '@/utils/cn';

const CUSTOMER_NAV = [
  { label: 'Ringkasan Akun', to: '/dashboard', icon: LayoutDashboard, end: true },
  { label: 'Profil & Keamanan', to: '/dashboard/profil', icon: User, end: false },
  { label: 'Reservasi Saya', to: '/dashboard/reservasi', icon: BookmarkCheck, end: false },
  { label: 'Riwayat Pembayaran', to: '/dashboard/pembayaran', icon: CreditCard, end: false },
  { label: 'Notifikasi', to: '/dashboard/notifikasi', icon: Bell, end: false },
];

export function CustomerPortalShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col bg-warm-white">
      <DemoModeBanner />

      {/* Top Portal Header */}
      <header className="sticky top-0 z-30 border-b border-forest/10 bg-surface/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link to="/" aria-label="Beranda 4 AM PERUMAHAN">
              <BrandLogo variant="dark" />
            </Link>
            <Badge variant="emerald" className="hidden sm:inline-flex">
              Portal Pelanggan
            </Badge>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/katalog"
              className="hidden items-center gap-1.5 text-xs font-semibold text-emerald hover:text-forest sm:inline-flex"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              Katalog Rumah
            </Link>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Keluar
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <div className="rounded-2xl border border-forest/10 bg-surface p-5 shadow-card">
            {user && (
              <div className="border-b border-forest/8 pb-4">
                <p className="truncate font-heading text-base font-bold text-forest">
                  {user.fullName}
                </p>
                <p className="truncate text-xs text-muted">{user.email}</p>
                <Badge variant="gold" className="mt-2.5">
                  {ROLE_LABELS[user.role]}
                </Badge>
              </div>
            )}

            <nav aria-label="Menu dashboard pelanggan" className="mt-4 space-y-1">
              {CUSTOMER_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-forest text-white shadow-xs'
                          : 'text-charcoal/80 hover:bg-warm-white hover:text-forest',
                      )
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Active Page Outlet */}
        <main className="lg:col-span-9">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export function CustomerOverviewPlaceholder() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-forest/10 bg-forest p-7 text-warm-white shadow-card">
        <Badge variant="gold" className="border-gold/40 bg-forest-dark/70 text-gold">
          Terautentikasi • Route Guard Aktif
        </Badge>
        <h1 className="mt-3 font-heading text-2xl font-bold text-white sm:text-3xl">
          Selamat Datang, {user?.fullName ?? 'Pelanggan'}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/80">
          Akun Anda aktif dengan peran <strong>{user ? ROLE_LABELS[user.role] : 'Pelanggan'}</strong>. Anda sudah dapat memperbarui data profil & keamanan akun di menu{' '}
          <Link to="/dashboard/profil" className="font-semibold text-gold underline">
            Profil & Keamanan
          </Link>
          . Modul reservasi unit dan unggah bukti transfer manual akan terhubung penuh pada Phase 6–8.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: 'Reservasi Aktif', value: '0', note: 'Aktif di Phase 6' },
          { label: 'Menunggu Verifikasi', value: '0', note: 'Aktif di Phase 7' },
          { label: 'Notifikasi Baru', value: '0', note: 'Aktif di Phase 9' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-forest/10 bg-surface p-5 shadow-card"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              {stat.label}
            </p>
            <p className="mt-2 font-heading text-3xl font-extrabold text-forest">{stat.value}</p>
            <p className="mt-1 text-xs text-emerald">{stat.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
