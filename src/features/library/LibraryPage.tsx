import { BookOpen } from 'lucide-react';
import { SurfaceCard } from '@/components/ui/Surface';

export function LibraryPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 space-y-8">
      <div className="space-y-2 border-b border-[var(--border)] pb-6">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
          Public Discovery
        </p>
        <h1 className="font-display text-3xl text-[var(--foreground)]">
          The Grand Library
        </h1>
        <p className="text-sm text-[var(--foreground-muted)] max-w-2xl">
          Browse manuscripts and curated collections published by Eldia
          contributors.
        </p>
      </div>

      <SurfaceCard className="py-12 text-center space-y-3">
        <BookOpen
          className="h-8 w-8 text-[var(--accent-muted)] mx-auto"
          aria-hidden="true"
        />
        <h2 className="font-display text-xl text-[var(--foreground)]">
          The shelves await their first manuscripts
        </h2>
        <p className="text-sm text-[var(--foreground-muted)] max-w-md mx-auto">
          Public manuscript discovery, search, and reading views arrive in MVP
          3. Foundation authentication and privacy boundaries are ready.
        </p>
      </SurfaceCard>
    </div>
  );
}

