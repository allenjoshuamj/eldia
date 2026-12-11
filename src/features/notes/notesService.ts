import { getSupabaseClient } from '@/lib/supabase/client';
import type { Note, Visibility } from '@/types/database';

export const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB (matches bucket limit)

export interface NoteInput {
  title: string;
  summary: string;
  content: string;
  subject: string;
  visibility: Visibility;
}

export interface NoteValidationErrors {
  title?: string;
  summary?: string;
  subject?: string;
  file?: string;
}

export interface ListNotesOptions {
  search?: string;
  visibility?: Visibility | 'all';
  includeArchived?: boolean;
}

const NOTE_COLUMNS =
  'id, author_id, title, summary, content, subject, visibility, file_path, file_name, file_size, mime_type, is_archived, published_at, created_at, updated_at';

export function validateNoteInput(input: NoteInput): NoteValidationErrors {
  const errors: NoteValidationErrors = {};
  const title = input.title.trim();
  const summary = input.summary.trim();
  const subject = input.subject.trim();

  if (!title) {
    errors.title = 'Enter a manuscript title.';
  } else if (title.length > 200) {
    errors.title = 'Title must be 200 characters or fewer.';
  }

  if (summary.length > 500) {
    errors.summary = 'Summary must be 500 characters or fewer.';
  }

  if (subject.length > 80) {
    errors.subject = 'Subject must be 80 characters or fewer.';
  }

  return errors;
}

export function validatePdfFile(file: File): string | null {
  const isPdf =
    file.type === 'application/pdf' ||
    file.name.toLowerCase().endsWith('.pdf');
  if (!isPdf) {
    return 'Only PDF documents (.pdf) are supported.';
  }
  if (file.size > MAX_PDF_BYTES) {
    return 'PDF files must be 10 MB or smaller.';
  }
  if (file.size === 0) {
    return 'The selected PDF file is empty.';
  }
  return null;
}

/**
 * Generates an unpredictable storage path scoped to the user's UID folder.
 * Never uses raw user-provided filenames as trusted paths.
 */
export function buildSafePdfStoragePath(userId: string): string {
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `${userId}/${id}.pdf`;
}

export function bucketForVisibility(visibility: Visibility): string {
  return visibility === 'public' ? 'public-manuscripts' : 'private-manuscripts';
}

export async function listMyNotes(
  options: ListNotesOptions = {},
): Promise<{ data: Note[]; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { data: [], error: 'Supabase is not configured.' };
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    return { data: [], error: 'Your session has expired. Please sign in again.' };
  }

  let query = supabase
    .from('notes')
    .select(NOTE_COLUMNS)
    .eq('author_id', userData.user.id)
    .order('updated_at', { ascending: false })
    .limit(100);

  if (!options.includeArchived) {
    query = query.eq('is_archived', false);
  }

  if (options.visibility && options.visibility !== 'all') {
    query = query.eq('visibility', options.visibility);
  }

  const trimmedSearch = options.search?.trim();
  if (trimmedSearch) {
    const escaped = trimmedSearch.replace(/[%_,()]/g, ' ').trim();
    if (escaped) {
      query = query.or(
        `title.ilike.%${escaped}%,summary.ilike.%${escaped}%,subject.ilike.%${escaped}%,content.ilike.%${escaped}%`,
      );
    }
  }

  const { data, error } = await query;
  if (error) {
    return { data: [], error: error.message };
  }

  return { data: (data ?? []) as Note[], error: null };
}

export async function getMyNoteById(
  noteId: string,
): Promise<{ data: Note | null; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { data: null, error: 'Supabase is not configured.' };
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    return { data: null, error: 'Your session has expired. Please sign in again.' };
  }

  const { data, error } = await supabase
    .from('notes')
    .select(NOTE_COLUMNS)
    .eq('id', noteId)
    .eq('author_id', userData.user.id)
    .maybeSingle();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as Note | null, error: null };
}

export async function createNote(
  input: NoteInput,
  attachment?: {
    filePath: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
  } | null,
): Promise<{ data: Note | null; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { data: null, error: 'Supabase is not configured.' };
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    return { data: null, error: 'Your session has expired. Please sign in again.' };
  }

  const now = new Date().toISOString();
  const payload = {
    author_id: userData.user.id,
    title: input.title.trim(),
    summary: input.summary.trim() || null,
    content: input.content,
    subject: input.subject.trim() || null,
    visibility: input.visibility,
    published_at: input.visibility === 'public' ? now : null,
    file_path: attachment?.filePath ?? null,
    file_name: attachment?.fileName ?? null,
    file_size: attachment?.fileSize ?? null,
    mime_type: attachment?.mimeType ?? null,
  };

  const { data, error } = await supabase
    .from('notes')
    .insert(payload)
    .select(NOTE_COLUMNS)
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as Note, error: null };
}

export async function updateNote(
  noteId: string,
  input: NoteInput,
  existingNote: Note,
  attachment?: {
    filePath: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
  } | null,
): Promise<{ data: Note | null; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { data: null, error: 'Supabase is not configured.' };
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    return { data: null, error: 'Your session has expired. Please sign in again.' };
  }

  const publishedAt =
    input.visibility === 'public'
      ? existingNote.published_at ?? new Date().toISOString()
      : null;

  const payload = {
    title: input.title.trim(),
    summary: input.summary.trim() || null,
    content: input.content,
    subject: input.subject.trim() || null,
    visibility: input.visibility,
    published_at: publishedAt,
    file_path: attachment === undefined ? existingNote.file_path : (attachment?.filePath ?? null),
    file_name: attachment === undefined ? existingNote.file_name : (attachment?.fileName ?? null),
    file_size: attachment === undefined ? existingNote.file_size : (attachment?.fileSize ?? null),
    mime_type: attachment === undefined ? existingNote.mime_type : (attachment?.mimeType ?? null),
  };

  const { data, error } = await supabase
    .from('notes')
    .update(payload)
    .eq('id', noteId)
    .eq('author_id', userData.user.id)
    .select(NOTE_COLUMNS)
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as Note, error: null };
}

export async function setNoteArchived(
  noteId: string,
  isArchived: boolean,
): Promise<{ error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { error: 'Supabase is not configured.' };
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    return { error: 'Your session has expired. Please sign in again.' };
  }

  const { error } = await supabase
    .from('notes')
    .update({ is_archived: isArchived })
    .eq('id', noteId)
    .eq('author_id', userData.user.id);

  return { error: error ? error.message : null };
}

export async function deleteMyNote(note: Note): Promise<{ error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { error: 'Supabase is not configured.' };
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    return { error: 'Your session has expired. Please sign in again.' };
  }

  const { error } = await supabase
    .from('notes')
    .delete()
    .eq('id', note.id)
    .eq('author_id', userData.user.id);

  if (error) {
    return { error: error.message };
  }

  if (note.file_path) {
    const bucket = bucketForVisibility(note.visibility);
    await supabase.storage.from(bucket).remove([note.file_path]);
  }

  return { error: null };
}

export async function uploadManuscriptPdf(
  file: File,
  visibility: Visibility,
): Promise<{
  data: {
    filePath: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
  } | null;
  error: string | null;
}> {
  const validationError = validatePdfFile(file);
  if (validationError) {
    return { data: null, error: validationError };
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    return { data: null, error: 'Supabase is not configured.' };
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    return { data: null, error: 'Your session has expired. Please sign in again.' };
  }

  const filePath = buildSafePdfStoragePath(userData.user.id);
  const bucket = bucketForVisibility(visibility);

  const { error } = await supabase.storage.from(bucket).upload(filePath, file, {
    contentType: 'application/pdf',
    upsert: false,
  });

  if (error) {
    return { data: null, error: error.message };
  }

  return {
    data: {
      filePath,
      fileName: file.name,
      fileSize: file.size,
      mimeType: 'application/pdf',
    },
    error: null,
  };
}

export async function removeManuscriptPdf(
  filePath: string,
  visibility: Visibility,
): Promise<{ error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { error: 'Supabase is not configured.' };
  }

  const bucket = bucketForVisibility(visibility);
  const { error } = await supabase.storage.from(bucket).remove([filePath]);
  return { error: error ? error.message : null };
}

/**
 * Generates a short-lived signed URL (5 minutes) for private PDFs,
 * or a public URL for published public PDFs.
 */
export async function getManuscriptPdfUrl(
  filePath: string,
  visibility: Visibility,
): Promise<{ url: string | null; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { url: null, error: 'Supabase is not configured.' };
  }

  const bucket = bucketForVisibility(visibility);
  if (visibility === 'private') {
    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrl(filePath, 300);
    if (error || !data?.signedUrl) {
      return { url: null, error: error?.message ?? 'Could not create signed URL.' };
    }
    return { url: data.signedUrl, error: null };
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
  return { url: data.publicUrl, error: null };
}

/**
 * Moves an existing PDF between private-manuscripts and public-manuscripts
 * when a manuscript's visibility changes, so private files are never left
 * in the public bucket and public files are accessible.
 */
export async function moveManuscriptPdfBucket(
  filePath: string,
  fromVisibility: Visibility,
  toVisibility: Visibility,
): Promise<{ error: string | null }> {
  if (fromVisibility === toVisibility) {
    return { error: null };
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    return { error: 'Supabase is not configured.' };
  }

  const fromBucket = bucketForVisibility(fromVisibility);
  const toBucket = bucketForVisibility(toVisibility);

  const { data: downloaded, error: downloadError } = await supabase.storage
    .from(fromBucket)
    .download(filePath);

  if (downloadError || !downloaded) {
    return { error: downloadError?.message ?? 'Could not read existing PDF.' };
  }

  const { error: uploadError } = await supabase.storage
    .from(toBucket)
    .upload(filePath, downloaded, {
      contentType: 'application/pdf',
      upsert: true,
    });

  if (uploadError) {
    return { error: uploadError.message };
  }

  await supabase.storage.from(fromBucket).remove([filePath]);
  return { error: null };
}

