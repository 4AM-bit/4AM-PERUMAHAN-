import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ArrowUpRight, LayoutDashboard, LogOut, Menu, User, X } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { Button } from '@/components/ui/Button';
import { buttonVariants } from '@/components/ui/buttonVariants';
import { useAuth } from '@/hooks/useAuth';
import { isStaffRole, ROLE_LABELS } from '@/types';
import { cn } from '@/utils/cn';

const NAV_ITEMS = [
  { label: 'Beranda', to: '/' },
  { label: 'Proyek', to: '/proyek' },
  { label: 'Katalog Rumah', to: '/katalog' },
  { label: 'Fasilitas', to: '/#fasilitas' },
  { label: 'Kontak', to: '/kontak' },
];

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const portalPath = user && isStaffRole(user.role) ? '/admin' : '/dashboard';

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-40 w-full transition-all duration-300',
        scrolled
          ? 'border-b border-forest/10 bg-surface/95 shadow-xs backdrop-blur-md'
          : 'border-b border-forest/6 bg-surface/88 backdrop-blur-sm',
      )}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          aria-label="4 AM PERUMAHAN Beranda"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40"
        >
          <BrandLogo variant="dark" />
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) =>
            item.to.includes('#') ? (
              <Link
                key={item.to}
                to={item.to}
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-charcoal/80 transition-colors hover:bg-forest/5 hover:text-forest"
              >
                {item.label}
              </Link>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3.5 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-forest/8 font-semibold text-forest'
                      : 'text-charcoal/80 hover:bg-forest/5 hover:text-forest',
                  )
                }
              >
                {item.label}
              </NavLink>
            ),
          )}
        </nav>

        {/* Desktop Auth / CTA */}
        <div className="hidden items-center gap-2.5 lg:flex">
          {isAuthenticated && user ? (
            <>
              <Link
                to={portalPath}
                className={buttonVariants({ variant: 'outline', size: 'sm' })}
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                <span className="max-w-32 truncate">{user.fullName}</span>
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout} aria-label="Keluar">
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Keluar
              </Button>
            </>
          ) : (
            <>
              <Link to="/login" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
                <User className="h-4 w-4" aria-hidden="true" />
                Masuk
              </Link>
              <Link to="/katalog" className={buttonVariants({ variant: 'primary', size: 'sm' })}>
                Jelajahi Rumah
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-forest/12 bg-surface text-forest transition-colors hover:bg-forest/5 lg:hidden cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Navigation Panel */}
      {mobileOpen && (
        <div className="border-t border-forest/10 bg-surface lg:hidden">
          <nav
            aria-label="Navigasi mobile"
            className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
          >
            {NAV_ITEMS.map((item) =>
              item.to.includes('#') ? (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-4 py-3 text-sm font-medium text-charcoal transition-colors hover:bg-warm-white hover:text-forest"
                >
                  {item.label}
                </Link>
              ) : (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'rounded-xl px-4 py-3 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-forest/8 font-semibold text-forest'
                        : 'text-charcoal hover:bg-warm-white hover:text-forest',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ),
            )}

            <div className="mt-3 border-t border-forest/10 pt-4">
              {isAuthenticated && user ? (
                <div className="space-y-2.5">
                  <div className="rounded-xl bg-warm-white px-4 py-2.5">
                    <p className="text-sm font-bold text-forest">{user.fullName}</p>
                    <p className="text-xs text-muted">{ROLE_LABELS[user.role]}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      to={portalPath}
                      onClick={() => setMobileOpen(false)}
                      className={buttonVariants({
                        variant: 'primary',
                        size: 'md',
                        className: 'w-full',
                      })}
                    >
                      Dashboard
                    </Link>
                    <Button
                      variant="outline"
                      size="md"
                      onClick={handleLogout}
                      className="w-full"
                    >
                      Keluar
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className={buttonVariants({
                      variant: 'outline',
                      size: 'md',
                      className: 'w-full',
                    })}
                  >
                    <User className="h-4 w-4" aria-hidden="true" />
                    Masuk
                  </Link>
                  <Link
                    to="/katalog"
                    onClick={() => setMobileOpen(false)}
                    className={buttonVariants({
                      variant: 'primary',
                      size: 'md',
                      className: 'w-full',
                    })}
                  >
                    Jelajahi Rumah
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
