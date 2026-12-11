import { describe, expect, it } from 'vitest';
import { validateProfileInput } from '@/features/auth/authService';

describe('validateProfileInput', () => {
  it('accepts a valid contributor handle, display name, and bio', () => {
    const errors = validateProfileInput({
      username: 'aeliana_scribe',
      displayName: 'Aeliana of Eldia',
      bio: 'Archivist of botanical manuscripts.',
    });
    expect(errors).toEqual({});
  });

  it('rejects invalid handle characters and lengths', () => {
    const errors = validateProfileInput({
      username: 'Bad Handle!',
      displayName: 'Aeliana',
      bio: '',
    });
    expect(errors.username).toBeDefined();
  });

  it('rejects empty display name and overly long bio', () => {
    const errors = validateProfileInput({
      username: 'elrond_01',
      displayName: ' ',
      bio: 'a'.repeat(401),
    });
    expect(errors.displayName).toBeDefined();
    expect(errors.bio).toBeDefined();
  });
});

