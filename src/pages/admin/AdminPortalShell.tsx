import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Building2,
  CreditCard,
  FileCheck2,
  Home,
  Image,
  KeySquare,
  Landmark,
  LayoutDashboard,
  LogOut,
  Settings,
  ShieldCheck,
  Sparkles,
  User,
  Users,
  WalletCards,
} from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { DemoModeBanner } from '@/components/common/DemoModeBanner';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { ROLE_LABELS, type UserRole } from '@/types';
import { cn } from '@/utils/cn';

interface AdminNavItem {
  label: string;
  to: string;
  icon: typeof LayoutDashboard;
  end?: boolean;
  allowedRoles: UserRole[];
}

const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    label: 'Dashboard Overview',
    to: '/admin',
    icon: LayoutDashboard,
    end: true,
    allowedRoles: ['sales', 'admin', 'super_admin'],
  },
  {
    label: 'Profil & Keamanan',
    to: '/admin/profil',
    icon: User,
    allowedRoles: ['sales', 'admin', 'super_admin'],
  },
  {
    label: 'Manajemen Proyek',
    to: '/admin/proyek',
    icon: Building2,
    allowedRoles: ['admin', 'super_admin'],
  },
  {
    label: 'Manajemen Tipe Rumah',
    to: '/admin/tipe-rumah',
    icon: Home,
    allowedRoles: ['admin', 'super_admin'],
  },
  {
    label: 'Manajemen Unit',
    to: '/admin/unit',
    icon: KeySquare,
    allowedRoles: ['sales', 'admin', 'super_admin'],
  },
  {
    label: 'Manajemen Pelanggan',
    to: '/admin/pelanggan',
    icon: Users,
    allowedRoles: ['sales', 'admin', 'super_admin'],
  },
  {
    label: 'Manajemen Reservasi',
    to: '/admin/reservasi',
    icon: FileCheck2,
    allowedRoles: ['sales', 'admin', 'super_admin'],
  },
  {
    label: 'Verifikasi Pembayaran',
    to: '/admin/pembayaran',
    icon: CreditCard,
    allowedRoles: ['admin', 'super_admin'],
  },
  {
    label: 'Manajemen Rekening',
    to: '/admin/rekening',
    icon: Landmark,
    allowedRoles: ['admin', 'super_admin'],
  },
  {
    label: 'Manajemen Banner',
    to: '/admin/banner',
    icon: WalletCards,
    allowedRoles: ['admin', 'super_admin'],
  },
  {
    label: 'Manajemen Galeri',
    to: '/admin/galeri',
    icon: Image,
    allowedRoles: ['admin', 'super_admin'],
  },
  {
    label: 'Manajemen Fasilitas',
    to: '/admin/fasilitas',
    icon: Sparkles,
    allowedRoles: ['admin', 'super_admin'],
  },
  {
    label: 'Manajemen Administrator',
    to: '/admin/administrator',
    icon: ShieldCheck,
    allowedRoles: ['super_admin'],
  },
  {
    label: 'Laporan',
    to: '/admin/laporan',
    icon: BarChart3,
    allowedRoles: ['sales', 'admin', 'super_admin'],
  },
  {
    label: 'Activity Logs',
    to: '/admin/activity-logs',
    icon: Activity,
    allowedRoles: ['admin', 'super_admin'],
  },
  {
    label: 'Pengaturan',
    to: '/admin/pengaturan',
    icon: Settings,
    allowedRoles: ['super_admin'],
  },
];

export function AdminPortalShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const visibleMenu = ADMIN_NAV_ITEMS.filter((item) =>
    user ? item.allowedRoles.includes(user.role) : false,
  );

  return (
    <div className="flex min-h-screen flex-col bg-warm-white">
      <DemoModeBanner />

      <div className="flex flex-1 flex-col lg:flex-row">
        {/* Forest Green Admin Sidebar */}
        <aside className="w-full shrink-0 bg-forest text-warm-white lg:w-72">
          <div className="flex h-full flex-col p-5">
            <Link to="/" aria-label="Beranda Publik 4 AM PERUMAHAN">
              <BrandLogo variant="light" />
            </Link>

            {user && (
              <div className="mt-5 rounded-xl border border-white/12 bg-white/6 p-3.5">
                <p className="truncate font-heading text-sm font-bold text-white">
                  {user.fullName}
                </p>
                <p className="truncate text-xs text-white/65">{user.email}</p>
                <Badge
                  variant="gold"
                  className="mt-2 border-gold/40 bg-forest-dark/70 text-gold"
                >
                  {ROLE_LABELS[user.role]}
                </Badge>
              </div>
            )}

            <nav aria-label="Menu administrator" className="mt-5 flex-1 space-y-1 overflow-y-auto">
              {visibleMenu.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-medium transition-colors',
                        isActive
                          ? 'bg-gold text-forest-dark font-bold shadow-xs'
                          : 'text-white/75 hover:bg-white/8 hover:text-white',
                      )
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            <div className="mt-5 border-t border-white/12 pt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="w-full border-white/25 text-white hover:border-white hover:bg-white/10"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Keluar Portal Admin
              </Button>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 p-5 sm:p-8 lg:p-10">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export function AdminOverviewPlaceholder() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-forest/10 bg-surface p-7 shadow-card">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="emerald">RBAC Aktif</Badge>
          {user && <Badge variant="gold">Role: {ROLE_LABELS[user.role]}</Badge>}
        </div>
        <h1 className="mt-3 font-heading text-2xl font-bold text-forest sm:text-3xl">
          Dashboard Administrator 4 AM PERUMAHAN
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          Autentikasi staf dan proteksi rute berbasis peran telah aktif. Menu di sidebar secara otomatis menyesuaikan hak akses Anda (misalnya menu <strong>Manajemen Administrator</strong> dan <strong>Pengaturan</strong> hanya dapat diakses oleh <strong>Super Administrator</strong>). Modul CRUD lengkap, analitik grafik, dan verifikasi pembayaran akan diimplementasikan pada Phase 5–9.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Proyek', value: '3', note: 'CRUD lengkap di Phase 5' },
          { label: 'Total Unit', value: '280', note: 'Manajemen unit di Phase 5' },
          { label: 'Unit Tersedia', value: '79', note: 'Sinkron DB di Phase 4' },
          { label: 'Verifikasi Tertunda', value: '0', note: 'Aktif di Phase 7' },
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
