import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  ExternalLink,
  FileText,
  Globe,
  Lock,
  Trash2,
  Upload,
} from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/Button';
import { StatusBanner, SurfaceCard } from '@/components/ui/Surface';
import {
  createNote,
  deleteMyNote,
  getManuscriptPdfUrl,
  getMyNoteById,
  moveManuscriptPdfBucket,
  removeManuscriptPdf,
  setNoteArchived,
  updateNote,
  uploadManuscriptPdf,
  validateNoteInput,
  validatePdfFile,
  type NoteValidationErrors,
} from '@/features/notes/notesService';
import type { Note, Visibility } from '@/types/database';

function formatBytes(bytes: number | null): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ScriptoriumPage() {
  const { noteId } = useParams<{ noteId: string }>();
  const isEditing = Boolean(noteId);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(isEditing);
  const [existingNote, setExistingNote] = useState<Note | null>(null);
  const [notFound, setNotFound] = useState(false);

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [visibility, setVisibility] = useState<Visibility>('private');

  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [removeExistingAttachment, setRemoveExistingAttachment] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<NoteValidationErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!noteId) return;
    let active = true;

    const load = async () => {
      setLoading(true);
      const { data, error } = await getMyNoteById(noteId);
      if (!active) return;

      if (error) {
        setSubmitError(error);
        setLoading(false);
        return;
      }

      if (!data) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      setExistingNote(data);
      setTitle(data.title);
      setSubject(data.subject ?? '');
      setSummary(data.summary ?? '');
      setContent(data.content);
      setVisibility(data.visibility);
      setLoading(false);
    };

    void load();
    return () => {
      active = false;
    };
  }, [noteId]);

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;

    const fileError = validatePdfFile(file);
    if (fileError) {
      setFieldErrors((prev) => ({ ...prev, file: fileError }));
      e.target.value = '';
      return;
    }

    setFieldErrors((prev) => ({ ...prev, file: undefined }));
    setPendingFile(file);
    setRemoveExistingAttachment(false);
  };

  const handleOpenExistingPdf = async () => {
    if (!existingNote?.file_path) return;
    setSubmitError(null);
    const { url, error } = await getManuscriptPdfUrl(
      existingNote.file_path,
      existingNote.visibility,
    );
    if (error || !url) {
      setSubmitError(error ?? 'Unable to open PDF.');
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setStatusMessage(null);

    const input = { title, summary, content, subject, visibility };
    const errors = validateNoteInput(input);
    if (pendingFile) {
      const fileError = validatePdfFile(pendingFile);
      if (fileError) errors.file = fileError;
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      if (!isEditing) {
        let attachment: {
          filePath: string;
          fileName: string;
          fileSize: number;
          mimeType: string;
        } | null = null;

        if (pendingFile) {
          const uploaded = await uploadManuscriptPdf(pendingFile, visibility);
          if (uploaded.error || !uploaded.data) {
            setSubmitError(uploaded.error ?? 'PDF upload failed.');
            return;
          }
          attachment = uploaded.data;
        }

        const { data, error } = await createNote(input, attachment);
        if (error || !data) {
          if (attachment) {
            await removeManuscriptPdf(attachment.filePath, visibility);
          }
          setSubmitError(error ?? 'Could not save manuscript.');
          return;
        }

        navigate(`/archive/${data.id}`, { replace: true });
        setStatusMessage('Manuscript preserved in My Archive.');
        return;
      }

      if (!existingNote) return;

      let attachmentUpdate:
        | {
            filePath: string;
            fileName: string;
            fileSize: number;
            mimeType: string;
          }
        | null
        | undefined = undefined;

      if (pendingFile) {
        const uploaded = await uploadManuscriptPdf(pendingFile, visibility);
        if (uploaded.error || !uploaded.data) {
          setSubmitError(uploaded.error ?? 'PDF upload failed.');
          return;
        }
        attachmentUpdate = uploaded.data;
      } else if (removeExistingAttachment && existingNote.file_path) {
        attachmentUpdate = null;
      } else if (
        existingNote.file_path &&
        existingNote.visibility !== visibility
      ) {
        const moved = await moveManuscriptPdfBucket(
          existingNote.file_path,
          existingNote.visibility,
          visibility,
        );
        if (moved.error) {
          setSubmitError(moved.error);
          return;
        }
      }

      const { data, error } = await updateNote(
        existingNote.id,
        input,
        existingNote,
        attachmentUpdate,
      );

      if (error || !data) {
        if (attachmentUpdate) {
          await removeManuscriptPdf(attachmentUpdate.filePath, visibility);
        }
        setSubmitError(error ?? 'Could not update manuscript.');
        return;
      }

      // Clean up replaced/removed old file after DB update succeeds
      if (
        existingNote.file_path &&
        (pendingFile || removeExistingAttachment)
      ) {
        await removeManuscriptPdf(
          existingNote.file_path,
          existingNote.visibility,
        );
      }

      setExistingNote(data);
      setPendingFile(null);
      setRemoveExistingAttachment(false);
      setStatusMessage('Manuscript updated.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleArchive = async () => {
    if (!existingNote) return;
    setSubmitError(null);
    setSubmitting(true);
    const nextArchived = !existingNote.is_archived;
    const { error } = await setNoteArchived(existingNote.id, nextArchived);
    setSubmitting(false);

    if (error) {
      setSubmitError(error);
      return;
    }

    setExistingNote({ ...existingNote, is_archived: nextArchived });
    setStatusMessage(
      nextArchived
        ? 'Manuscript moved to archived records.'
        : 'Manuscript restored to active archive.',
    );
  };

  const handleDelete = async () => {
    if (!existingNote) return;
    setSubmitError(null);
    setSubmitting(true);
    const { error } = await deleteMyNote(existingNote);
    setSubmitting(false);

    if (error) {
      setSubmitError(error);
      return;
    }

    navigate('/archive', { replace: true });
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <StatusBanner>Opening The Scriptorium...</StatusBanner>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 space-y-4">
        <StatusBanner tone="error">
          Manuscript not found or you do not have access to it.
        </StatusBanner>
        <Link
          to="/archive"
          className={buttonVariants({ variant: 'secondary', size: 'sm' })}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Return to My Archive</span>
        </Link>
      </div>
    );
  }

  const hasSavedAttachment =
    Boolean(existingNote?.file_path) && !removeExistingAttachment && !pendingFile;

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            to="/archive"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[var(--accent-muted)] hover:text-[var(--accent)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to My Archive</span>
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl text-[var(--foreground)]">
            {isEditing ? 'The Scriptorium' : 'New Manuscript'}
          </h1>
        </div>

        {existingNote && (
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleToggleArchive}
              disabled={submitting}
            >
              {existingNote.is_archived ? (
                <>
                  <ArchiveRestore className="h-4 w-4" aria-hidden="true" />
                  <span>Restore</span>
                </>
              ) : (
                <>
                  <Archive className="h-4 w-4" aria-hidden="true" />
                  <span>Archive</span>
                </>
              )}
            </Button>

            {!confirmDelete ? (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setConfirmDelete(true)}
                disabled={submitting}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Delete</span>
              </Button>
            ) : (
              <div className="flex items-center gap-2 rounded-md border border-[var(--danger)]/50 bg-[var(--surface)] px-2.5 py-1">
                <span className="text-xs text-[var(--foreground)]">
                  Delete permanently?
                </span>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={handleDelete}
                  disabled={submitting}
                >
                  Confirm
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmDelete(false)}
                  disabled={submitting}
                >
                  Cancel
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {submitError && <StatusBanner tone="error">{submitError}</StatusBanner>}
      {statusMessage && (
        <StatusBanner tone="success">{statusMessage}</StatusBanner>
      )}
      {existingNote?.is_archived && (
        <StatusBanner tone="info">
          This manuscript is archived and hidden from your active list and The
          Grand Library.
        </StatusBanner>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* The Reading Chamber writing surface */}
        <div className="reading-chamber rounded-lg border p-6 sm:p-10 space-y-6 shadow-sm">
          <div>
            <label
              htmlFor="note-title"
              className="block text-xs font-medium uppercase tracking-wider text-[var(--chamber-ink-muted)] mb-1.5"
            >
              Title
            </label>
            <input
              id="note-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give this manuscript a clear title..."
              aria-invalid={Boolean(fieldErrors.title)}
              className="w-full rounded-md border border-[var(--chamber-border)] bg-[var(--chamber-surface)] px-3.5 py-2.5 font-editorial text-2xl font-semibold text-[var(--chamber-ink)] placeholder:text-[var(--chamber-ink-muted)]/60 focus:border-[var(--accent)] focus:outline-none"
            />
            {fieldErrors.title && (
              <p className="mt-1.5 text-xs text-[#9E3B33]">
                {fieldErrors.title}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="note-subject"
                className="block text-xs font-medium uppercase tracking-wider text-[var(--chamber-ink-muted)] mb-1.5"
              >
                Subject (optional)
              </label>
              <input
                id="note-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Botany, Cartography, Philosophy"
                aria-invalid={Boolean(fieldErrors.subject)}
                className="w-full rounded-md border border-[var(--chamber-border)] bg-[var(--chamber-surface)] px-3.5 py-2 text-sm text-[var(--chamber-ink)] placeholder:text-[var(--chamber-ink-muted)]/60 focus:border-[var(--accent)] focus:outline-none"
              />
              {fieldErrors.subject && (
                <p className="mt-1.5 text-xs text-[#9E3B33]">
                  {fieldErrors.subject}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="note-summary"
                className="block text-xs font-medium uppercase tracking-wider text-[var(--chamber-ink-muted)] mb-1.5"
              >
                Summary (optional)
              </label>
              <input
                id="note-summary"
                type="text"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="A brief note on what this manuscript covers"
                aria-invalid={Boolean(fieldErrors.summary)}
                className="w-full rounded-md border border-[var(--chamber-border)] bg-[var(--chamber-surface)] px-3.5 py-2 text-sm text-[var(--chamber-ink)] placeholder:text-[var(--chamber-ink-muted)]/60 focus:border-[var(--accent)] focus:outline-none"
              />
              {fieldErrors.summary && (
                <p className="mt-1.5 text-xs text-[#9E3B33]">
                  {fieldErrors.summary}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="note-content"
              className="block text-xs font-medium uppercase tracking-wider text-[var(--chamber-ink-muted)] mb-1.5"
            >
              Manuscript Body
            </label>
            <textarea
              id="note-content"
              rows={14}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your manuscript here..."
              className="w-full rounded-md border border-[var(--chamber-border)] bg-[var(--chamber-surface)] px-4 py-3 font-editorial text-lg leading-relaxed text-[var(--chamber-ink)] placeholder:text-[var(--chamber-ink-muted)]/60 focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
        </div>

        {/* Visibility & PDF Attachment Controls */}
        <div className="grid gap-6 md:grid-cols-2">
          <SurfaceCard className="space-y-4">
            <div>
              <h2 className="font-display text-base text-[var(--foreground)]">
                Visibility
              </h2>
              <p className="text-xs text-[var(--foreground-muted)] mt-1">
                Manuscripts are private by default.
              </p>
            </div>

            <div className="space-y-2.5" role="radiogroup" aria-label="Manuscript visibility">
              <label className="flex items-start gap-3 rounded-md border border-[var(--border)] bg-[var(--background)] p-3 cursor-pointer">
                <input
                  type="radio"
                  name="visibility"
                  value="private"
                  checked={visibility === 'private'}
                  onChange={() => setVisibility('private')}
                  className="mt-0.5 accent-[var(--accent)]"
                />
                <div className="space-y-0.5">
                  <span className="flex items-center gap-1.5 text-sm font-medium text-[var(--foreground)]">
                    <Lock className="h-3.5 w-3.5 text-[var(--accent-muted)]" aria-hidden="true" />
                    Private
                  </span>
                  <span className="block text-xs text-[var(--foreground-muted)]">
                    Visible only to you inside My Archive.
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-3 rounded-md border border-[var(--border)] bg-[var(--background)] p-3 cursor-pointer">
                <input
                  type="radio"
                  name="visibility"
                  value="public"
                  checked={visibility === 'public'}
                  onChange={() => setVisibility('public')}
                  className="mt-0.5 accent-[var(--accent)]"
                />
                <div className="space-y-0.5">
                  <span className="flex items-center gap-1.5 text-sm font-medium text-[var(--foreground)]">
                    <Globe className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    Public
                  </span>
                  <span className="block text-xs text-[var(--foreground-muted)]">
                    Eligible for discovery in The Grand Library.
                  </span>
                </div>
              </label>
            </div>
          </SurfaceCard>

          <SurfaceCard className="space-y-4">
            <div>
              <h2 className="font-display text-base text-[var(--foreground)]">
                PDF Attachment
              </h2>
              <p className="text-xs text-[var(--foreground-muted)] mt-1">
                Optional PDF document up to 10 MB. Stored privately unless
                published.
              </p>
            </div>

            {hasSavedAttachment && existingNote && (
              <div className="flex items-center justify-between gap-2 rounded-md border border-[var(--border)] bg-[var(--background)] p-3">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText
                    className="h-4 w-4 shrink-0 text-[var(--accent)]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm text-[var(--foreground)]">
                      {existingNote.file_name ?? 'Attached PDF'}
                    </p>
                    <p className="text-xs text-[var(--foreground-muted)]">
                      {formatBytes(existingNote.file_size)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleOpenExistingPdf}
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Open</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setRemoveExistingAttachment(true)}
                  >
                    Remove
                  </Button>
                </div>
              </div>
            )}

            {pendingFile && (
              <div className="flex items-center justify-between gap-2 rounded-md border border-[var(--accent)]/50 bg-[var(--background)] p-3">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText
                    className="h-4 w-4 shrink-0 text-[var(--accent)]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm text-[var(--foreground)]">
                      {pendingFile.name}
                    </p>
                    <p className="text-xs text-[var(--foreground-muted)]">
                      {formatBytes(pendingFile.size)} · Ready to upload
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setPendingFile(null)}
                >
                  Clear
                </Button>
              </div>
            )}

            <div>
              <label
                htmlFor="note-pdf"
                className={buttonVariants({
                  variant: 'secondary',
                  size: 'sm',
                  className: 'w-full justify-center',
                })}
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>
                  {hasSavedAttachment || pendingFile
                    ? 'Replace PDF'
                    : 'Upload PDF'}
                </span>
              </label>
              <input
                id="note-pdf"
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleFileSelect}
                className="sr-only"
              />
              {fieldErrors.file && (
                <p className="mt-1.5 text-xs text-[var(--danger)]">
                  {fieldErrors.file}
                </p>
              )}
            </div>
          </SurfaceCard>
        </div>

        <div className="flex items-center justify-end gap-3">
          <Link
            to="/archive"
            className={buttonVariants({ variant: 'ghost', size: 'md' })}
          >
            Cancel
          </Link>
          <Button type="submit" size="lg" disabled={submitting}>
            {submitting
              ? 'Preserving...'
              : isEditing
                ? 'Save changes'
                : 'Preserve manuscript'}
          </Button>
        </div>
      </form>
    </div>
  );
}

