import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { buttonVariants } from '@/components/ui/buttonVariants';
import { useAuth } from '@/hooks/useAuth';
import { isStaffRole, ROLE_LABELS } from '@/types';

export function UnauthorizedPage() {
  const { user } = useAuth();
  const homeDestination = user ? (isStaffRole(user.role) ? '/admin' : '/dashboard') : '/';

  return (
    <section className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
      <div className="w-full rounded-3xl border border-red-200/80 bg-surface p-8 shadow-card sm:p-10">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <ShieldAlert className="h-7 w-7" aria-hidden="true" />
        </div>
        <Badge variant="danger" className="mb-3">
          403 • Akses Dibatasi (RBAC)
        </Badge>
        <h1 className="font-heading text-2xl font-bold text-forest">
          Anda Tidak Memiliki Hak Akses ke Halaman Ini
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Halaman yang Anda tuju memerlukan tingkat peran khusus.{' '}
          {user && (
            <>
              Saat ini Anda masuk sebagai{' '}
              <strong className="text-forest">{ROLE_LABELS[user.role]}</strong>.
            </>
          )}
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link to={homeDestination} className={buttonVariants({ variant: 'primary', size: 'md' })}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke Portal Anda
          </Link>
          <Link to="/" className={buttonVariants({ variant: 'outline', size: 'md' })}>
            Ke Beranda Publik
          </Link>
        </div>
      </div>
    </section>
  );
}
