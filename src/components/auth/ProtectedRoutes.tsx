import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import type { UserRole } from '@/types';

function FullScreenLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <div className="flex flex-col items-center gap-3">
        <Loader2 size={28} className="animate-spin text-emerald-600" />
        <p className="text-sm text-gray-500">Checking your session…</p>
      </div>
    </div>
  );
}

/** Blocks signed-out visitors. Remembers where they were headed. */
export function RequireAuth() {
  const { profile, loading } = useAuth();
  const location = useLocation();
  if (loading) return <FullScreenLoader />;
  if (!profile) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return <Outlet />;
}

/** Signed-in users only (login/register pages redirect away). */
export function RedirectIfAuthed() {
  const { profile, loading } = useAuth();
  if (loading) return <FullScreenLoader />;
  if (profile) return <Navigate to={profile.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  return <Outlet />;
}

/** Blocks users without the required role; wrong-role visitors land on their own dashboard. */
export function RequireRole({ role }: { role: UserRole }) {
  const { profile, loading } = useAuth();
  const location = useLocation();
  if (loading) return <FullScreenLoader />;
  if (!profile) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (profile.role !== role) return <Navigate to={profile.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  return <Outlet />;
}
