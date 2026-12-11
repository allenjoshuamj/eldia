import { describe, expect, it } from 'vitest';
import {
  bucketForVisibility,
  buildSafePdfStoragePath,
  MAX_PDF_BYTES,
  validateNoteInput,
  validatePdfFile,
} from '@/features/notes/notesService';

describe('notesService validation and storage paths', () => {
  it('validates manuscript title, summary, and subject limits', () => {
    expect(
      validateNoteInput({
        title: '   ',
        summary: '',
        content: 'Body',
        subject: '',
        visibility: 'private',
      }).title,
    ).toBe('Enter a manuscript title.');

    expect(
      validateNoteInput({
        title: 'Valid Title',
        summary: 'a'.repeat(501),
        content: 'Body',
        subject: 'b'.repeat(81),
        visibility: 'private',
      }),
    ).toEqual({
      summary: 'Summary must be 500 characters or fewer.',
      subject: 'Subject must be 80 characters or fewer.',
    });
  });

  it('validates PDF type and size bounds', () => {
    const validPdf = new File(['%PDF-1.4'], 'notes.pdf', {
      type: 'application/pdf',
    });
    expect(validatePdfFile(validPdf)).toBeNull();

    const textFile = new File(['hello'], 'notes.txt', { type: 'text/plain' });
    expect(validatePdfFile(textFile)).toBe(
      'Only PDF documents (.pdf) are supported.',
    );

    const emptyPdf = new File([], 'empty.pdf', { type: 'application/pdf' });
    expect(validatePdfFile(emptyPdf)).toBe('The selected PDF file is empty.');

    const hugePdf = new File(['x'], 'huge.pdf', { type: 'application/pdf' });
    Object.defineProperty(hugePdf, 'size', { value: MAX_PDF_BYTES + 1 });
    expect(validatePdfFile(hugePdf)).toBe('PDF files must be 10 MB or smaller.');
  });

  it('builds safe user-scoped storage paths without trusting user filenames', () => {
    const path = buildSafePdfStoragePath('user-123');
    expect(path.startsWith('user-123/')).toBe(true);
    expect(path.endsWith('.pdf')).toBe(true);
    expect(path).not.toContain('..');
  });

  it('maps visibility to the correct storage bucket', () => {
    expect(bucketForVisibility('private')).toBe('private-manuscripts');
    expect(bucketForVisibility('public')).toBe('public-manuscripts');
  });
});

