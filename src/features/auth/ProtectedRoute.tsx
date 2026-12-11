import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/features/auth/useAuth';
import { StatusBanner } from '@/components/ui/Surface';

/**
 * UX route guard for authenticated areas such as My Archive and The Observatory.
 * Database authorization is enforced separately by Supabase RLS.
 */
export function ProtectedRoute({
  children,
  requireProfile = false,
}: {
  children: ReactNode;
  requireProfile?: boolean;
}) {
  const { status, profile, profileLoading } = useAuth();
  const location = useLocation();

  if (status === 'loading' || profileLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <StatusBanner>Opening the archive...</StatusBanner>
      </div>
    );
  }

  if (status === 'unconfigured') {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <StatusBanner tone="error">
          Supabase is not configured yet. Copy <code>.env.example</code> to{' '}
          <code>.env.local</code> and add your project URL and publishable key.
        </StatusBanner>
      </div>
    );
  }

  if (status === 'unauthenticated' || status === 'expired') {
    return (
      <Navigate
        to="/sign-in"
        replace
        state={{
          from: location.pathname,
          expired: status === 'expired',
        }}
      />
    );
  }

  if (requireProfile && !profile && location.pathname !== '/profile/setup') {
    return <Navigate to="/profile/setup" replace />;
  }

  return <>{children}</>;
}
