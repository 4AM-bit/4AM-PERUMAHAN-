import { Navigate, Outlet } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { isStaffRole } from '@/types';

export function GuestOnlyRoute() {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 bg-warm-white px-4">
        <Loader2 className="h-8 w-8 animate-spin text-forest" aria-hidden="true" />
        <p className="text-sm font-medium text-muted">Memuat...</p>
      </div>
    );
  }

  if (isAuthenticated && user) {
    return <Navigate to={isStaffRole(user.role) ? '/admin' : '/dashboard'} replace />;
  }

  return <Outlet />;
}
