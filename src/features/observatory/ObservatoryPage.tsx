import { Compass } from 'lucide-react';
import { SurfaceCard } from '@/components/ui/Surface';

export function ObservatoryPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 space-y-8">
      <div className="space-y-2 border-b border-[var(--border)] pb-6">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
          Personal Activity
        </p>
        <h1 className="font-display text-3xl text-[var(--foreground)]">
          The Observatory
        </h1>
        <p className="text-sm text-[var(--foreground-muted)]">
          A quiet view of your published manuscripts and archival activity.
        </p>
      </div>

      <SurfaceCard className="py-12 text-center space-y-3">
        <Compass
          className="h-8 w-8 text-[var(--accent-muted)] mx-auto"
          aria-hidden="true"
        />
        <h2 className="font-display text-xl text-[var(--foreground)]">
          No recorded activity yet
        </h2>
        <p className="text-sm text-[var(--foreground-muted)] max-w-md mx-auto">
          Contribution metrics will appear here once manuscripts are authored
          and published.
        </p>
      </SurfaceCard>
    </div>
  );
}

