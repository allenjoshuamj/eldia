import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  ArchiveRestore,
  ExternalLink,
  Feather,
  FileText,
  Globe,
  Lock,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/Button';
import { Input } from '@/components/ui/FormFields';
import { StatusBanner, SurfaceCard } from '@/components/ui/Surface';
import { useAuth } from '@/features/auth/useAuth';
import {
  deleteMyNote,
  getManuscriptPdfUrl,
  listMyNotes,
  setNoteArchived,
} from '@/features/notes/notesService';
import type { Note, Visibility } from '@/types/database';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function ArchivePage() {
  const { profile, user } = useAuth();

  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [visibilityFilter, setVisibilityFilter] = useState<Visibility | 'all'>('all');
  const [includeArchived, setIncludeArchived] = useState(false);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const fetchNotes = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: fetchError } = await listMyNotes({
      search,
      visibility: visibilityFilter,
      includeArchived,
    });
    if (fetchError) {
      setError(fetchError);
    } else {
      setNotes(data);
    }
    setLoading(false);
  }, [search, visibilityFilter, includeArchived]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchNotes();
    }, 150);
    return () => window.clearTimeout(timer);
  }, [fetchNotes]);

  const handleOpenPdf = async (note: Note) => {
    if (!note.file_path) return;
    setError(null);
    const { url, error: urlError } = await getManuscriptPdfUrl(
      note.file_path,
      note.visibility,
    );
    if (urlError || !url) {
      setError(urlError ?? 'Could not open PDF attachment.');
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleToggleArchive = async (note: Note) => {
    setBusyId(note.id);
    setError(null);
    const { error: updateError } = await setNoteArchived(note.id, !note.is_archived);
    setBusyId(null);

    if (updateError) {
      setError(updateError);
      return;
    }
    await fetchNotes();
  };

  const handleDelete = async (note: Note) => {
    setBusyId(note.id);
    setError(null);
    const { error: deleteError } = await deleteMyNote(note);
    setBusyId(null);
    setConfirmDeleteId(null);

    if (deleteError) {
      setError(deleteError);
      return;
    }
    setNotes((prev) => prev.filter((item) => item.id !== note.id));
  };

  const hasActiveFilters =
    Boolean(search.trim()) || visibilityFilter !== 'all' || includeArchived;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 space-y-8">
      {/* Header */}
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
            . Manuscripts are private unless you mark them public.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/profile/setup"
            className={buttonVariants({ variant: 'secondary', size: 'sm' })}
          >
            Edit profile
          </Link>
          <Link
            to="/archive/new"
            className={buttonVariants({ variant: 'primary', size: 'sm' })}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New manuscript</span>
          </Link>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--foreground-muted)]"
            aria-hidden="true"
          />
          <Input
            type="search"
            aria-label="Search my manuscripts"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search titles, subjects, or text..."
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            className="inline-flex rounded-md border border-[var(--border)] bg-[var(--surface)] p-0.5"
            role="group"
            aria-label="Filter by visibility"
          >
            {(['all', 'private', 'public'] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setVisibilityFilter(option)}
                className={`px-3 py-1 text-xs rounded capitalize transition-colors cursor-pointer ${
                  visibilityFilter === option
                    ? 'bg-[var(--background)] text-[var(--accent)]'
                    : 'text-[var(--foreground-muted)] hover:text-[var(--foreground)]'
                }`}
              >
                {option}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-[var(--foreground-muted)] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeArchived}
              onChange={(e) => setIncludeArchived(e.target.checked)}
              className="accent-[var(--accent)]"
            />
            <span>Show archived</span>
          </label>
        </div>
      </div>

      {error && (
        <StatusBanner tone="error">
          <div className="flex items-center justify-between gap-4">
            <span>{error}</span>
            <Button variant="secondary" size="sm" onClick={fetchNotes}>
              Retry
            </Button>
          </div>
        </StatusBanner>
      )}

      {/* List / Loading / Empty states */}
      {loading ? (
        <StatusBanner>Loading your manuscripts...</StatusBanner>
      ) : notes.length === 0 ? (
        <SurfaceCard className="py-12 text-center space-y-4">
          <Feather
            className="h-8 w-8 text-[var(--accent)] mx-auto"
            aria-hidden="true"
          />
          <h2 className="font-display text-xl text-[var(--foreground)]">
            {hasActiveFilters
              ? 'No manuscripts match your filters'
              : 'Your archive is quiet'}
          </h2>
          <p className="text-sm text-[var(--foreground-muted)] max-w-md mx-auto">
            {hasActiveFilters
              ? 'Try clearing your search or visibility filter.'
              : 'Open The Scriptorium to write your first note or upload a private PDF.'}
          </p>
          {!hasActiveFilters && (
            <div className="pt-2">
              <Link
                to="/archive/new"
                className={buttonVariants({ variant: 'primary', size: 'md' })}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Create your first manuscript</span>
              </Link>
            </div>
          )}
        </SurfaceCard>
      ) : (
        <ul className="space-y-4">
          {notes.map((note) => (
            <li key={note.id}>
              <SurfaceCard className="p-5 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {note.visibility === 'public' ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[var(--accent)]/40 bg-[var(--background)] px-2.5 py-0.5 text-[var(--accent)]">
                          <Globe className="h-3 w-3" aria-hidden="true" />
                          Public
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--background)] px-2.5 py-0.5 text-[var(--accent-muted)]">
                          <Lock className="h-3 w-3" aria-hidden="true" />
                          Private
                        </span>
                      )}

                      {note.is_archived && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--background)] px-2.5 py-0.5 text-[var(--foreground-muted)]">
                          <Archive className="h-3 w-3" aria-hidden="true" />
                          Archived
                        </span>
                      )}

                      {note.subject && (
                        <span className="text-[var(--foreground-muted)]">
                          · {note.subject}
                        </span>
                      )}

                      <span className="text-[var(--foreground-muted)]">
                        · Updated {formatDate(note.updated_at)}
                      </span>
                    </div>

                    <h2 className="font-editorial text-2xl font-semibold text-[var(--foreground)]">
                      <Link
                        to={`/archive/${note.id}`}
                        className="hover:text-[var(--accent)] transition-colors"
                      >
                        {note.title}
                      </Link>
                    </h2>

                    {note.summary && (
                      <p className="text-sm text-[var(--foreground-muted)] line-clamp-2">
                        {note.summary}
                      </p>
                    )}

                    {note.file_path && (
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => handleOpenPdf(note)}
                          className="inline-flex items-center gap-1.5 text-xs text-[var(--accent)] hover:text-[var(--accent-hover)] underline underline-offset-4 cursor-pointer"
                        >
                          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{note.file_name ?? 'Attached PDF'}</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Link
                      to={`/archive/${note.id}`}
                      className={buttonVariants({
                        variant: 'secondary',
                        size: 'sm',
                      })}
                    >
                      Open
                    </Link>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggleArchive(note)}
                      disabled={busyId === note.id}
                      aria-label={
                        note.is_archived
                          ? `Restore ${note.title}`
                          : `Archive ${note.title}`
                      }
                    >
                      {note.is_archived ? (
                        <ArchiveRestore className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Archive className="h-4 w-4" aria-hidden="true" />
                      )}
                    </Button>

                    {confirmDeleteId === note.id ? (
                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleDelete(note)}
                          disabled={busyId === note.id}
                        >
                          Delete
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setConfirmDeleteId(note.id)}
                        disabled={busyId === note.id}
                        aria-label={`Delete ${note.title}`}
                      >
                        <Trash2
                          className="h-4 w-4 text-[var(--danger)]"
                          aria-hidden="true"
                        />
                      </Button>
                    )}
                  </div>
                </div>
              </SurfaceCard>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
