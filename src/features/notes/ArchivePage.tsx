import { Feather, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { SurfaceCard } from '@/components/ui/Surface';
import { useAuth } from '@/features/auth/useAuth';

export function ArchivePage() {
  const { profile, user } = useAuth();

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border)] pb-6">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
            Personal Workspace
          </p>
          <h1 className="font-display text-3xl text-[var(--foreground)]">
            My Archive
          </h1>
          <p className="text-sm text-[var(--foreground-muted)]">
            Signed in as{' '}
            <span className="text-[var(--foreground)]">
              {profile?.display_name ?? user?.email}
            </span>
            . Everything here is private unless you publish it.
          </p>
        </div>

        <Link to="/profile/setup">
          <Button variant="secondary" size="sm">
            Edit profile
          </Button>
        </Link>
      </div>

      <SurfaceCard className="py-12 text-center space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--background)] px-3 py-1 text-xs text-[var(--accent-muted)]">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Private by default</span>
        </div>
        <div className="pt-2">
          <Feather
            className="h-8 w-8 text-[var(--accent)] mx-auto"
            aria-hidden="true"
          />
        </div>
        <h2 className="font-display text-xl text-[var(--foreground)]">
          Your personal archive is ready
        </h2>
        <p className="text-sm text-[var(--foreground-muted)] max-w-md mx-auto">
          Note creation in The Scriptorium and private PDF uploads will be
          enabled in MVP 2.
        </p>
      </SurfaceCard>
    </div>
  );
}
