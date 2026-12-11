import { Link } from 'react-router-dom';
import { BookOpen, Feather, Lock, ScrollText } from 'lucide-react';
import { buttonVariants } from '@/components/ui/Button';
import { SurfaceCard } from '@/components/ui/Surface';
import { useAuth } from '@/features/auth/useAuth';

export function LandingPage() {
  const { status } = useAuth();

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-14 sm:py-20 space-y-20">
      {/* Hero */}
      <section className="max-w-3xl space-y-6">
        <p className="text-xs uppercase tracking-[0.24em] text-[var(--accent)]">
          Sanctuary of Preserved Thought
        </p>
        <h1 className="font-display text-4xl sm:text-5xl leading-tight text-[var(--foreground)]">
          An archive for the curious.
          <span className="block text-[var(--accent)] mt-1">
            A sanctuary for knowledge.
          </span>
        </h1>
        <p className="font-editorial text-xl sm:text-2xl leading-relaxed text-[var(--foreground-muted)]">
          Write and upload manuscripts in quiet privacy, organize them into
          lasting collections, and publish selected works to The Grand Library.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            to="/library"
            className={buttonVariants({ variant: 'primary', size: 'lg' })}
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>Explore The Grand Library</span>
          </Link>
          <Link
            to={status === 'authenticated' ? '/archive' : '/sign-up'}
            className={buttonVariants({ variant: 'secondary', size: 'lg' })}
          >
            <Feather className="h-4 w-4" aria-hidden="true" />
            <span>
              {status === 'authenticated' ? 'Open My Archive' : 'Begin Your Archive'}
            </span>
          </Link>
        </div>
      </section>

      {/* Core Pillars */}
      <section aria-labelledby="pillars-heading" className="space-y-6">
        <h2
          id="pillars-heading"
          className="text-xs uppercase tracking-[0.2em] text-[var(--accent-muted)]"
        >
          How Eldia Works
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          <SurfaceCard className="space-y-3">
            <Lock className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <h3 className="font-display text-lg text-[var(--foreground)]">
              My Archive
            </h3>
            <p className="text-sm leading-relaxed text-[var(--foreground-muted)]">
              Every manuscript and uploaded document begins private by default.
              Your personal archive is yours alone until you choose to publish.
            </p>
          </SurfaceCard>

          <SurfaceCard className="space-y-3">
            <ScrollText className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <h3 className="font-display text-lg text-[var(--foreground)]">
              The Scriptorium
            </h3>
            <p className="text-sm leading-relaxed text-[var(--foreground-muted)]">
              Compose notes in a calm, distraction-free editor or upload PDFs,
              with clear visibility controls on every work.
            </p>
          </SurfaceCard>

          <SurfaceCard className="space-y-3">
            <BookOpen className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <h3 className="font-display text-lg text-[var(--foreground)]">
              The Grand Library
            </h3>
            <p className="text-sm leading-relaxed text-[var(--foreground-muted)]">
              Discover published manuscripts, curated collections, and fellow
              contributors across subjects and disciplines.
            </p>
          </SurfaceCard>
        </div>
      </section>

      {/* The Reading Chamber Preview */}
      <section aria-labelledby="chamber-heading" className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2
            id="chamber-heading"
            className="text-xs uppercase tracking-[0.2em] text-[var(--accent-muted)]"
          >
            The Reading Chamber
          </h2>
          <span className="text-xs text-[var(--foreground-muted)]">
            Typography-led reading surface
          </span>
        </div>

        <article className="reading-chamber rounded-lg border p-8 sm:p-12 max-w-3xl shadow-sm">
          <p className="text-xs uppercase tracking-[0.18em] text-[var(--chamber-ink-muted)]">
            Sample Manuscript · Archival Practice
          </p>
          <h3 className="font-editorial text-3xl font-semibold mt-2 text-[var(--chamber-ink)]">
            On Preserving What Outlives the Moment
          </h3>
          <p className="font-editorial text-lg leading-relaxed mt-4 text-[var(--chamber-ink)]">
            A library is not merely a storehouse of ink and parchment; it is a
            quiet covenant between those who studied carefully and those who
            will arrive with questions years later. When reading comes first,
            every margin and line serves clarity.
          </p>
        </article>
      </section>
    </div>
  );
}
