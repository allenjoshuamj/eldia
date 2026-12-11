import { getSupabaseClient } from '@/lib/supabase/client';

export interface ProfileInput {
  username: string;
  displayName: string;
  bio: string;
}

const USERNAME_PATTERN = /^[a-z0-9_]{3,24}$/;

export function validateProfileInput(input: ProfileInput): {
  username?: string;
  displayName?: string;
  bio?: string;
} {
  const errors: { username?: string; displayName?: string; bio?: string } = {};
  const trimmedUsername = input.username.trim().toLowerCase();
  const trimmedDisplay = input.displayName.trim();

  if (!trimmedUsername) {
    errors.username = 'Choose a contributor handle.';
  } else if (!USERNAME_PATTERN.test(trimmedUsername)) {
    errors.username =
      'Use 3 to 24 lowercase letters, numbers, or underscores.';
  }

  if (!trimmedDisplay) {
    errors.displayName = 'Enter a display name for your archive.';
  } else if (trimmedDisplay.length < 2 || trimmedDisplay.length > 60) {
    errors.displayName = 'Display name must be between 2 and 60 characters.';
  }

  if (input.bio.trim().length > 400) {
    errors.bio = 'Biography must be 400 characters or fewer.';
  }

  return errors;
}

export async function signInWithEmail(email: string, password: string) {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { error: 'Supabase is not configured. Add credentials to .env.local.' };
  }

  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  return { error: error ? error.message : null };
}

export async function signUpWithEmail(email: string, password: string) {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { error: 'Supabase is not configured. Add credentials to .env.local.' };
  }

  const emailRedirectTo =
    typeof window !== 'undefined'
      ? `${window.location.origin}/profile/setup`
      : undefined;

  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: emailRedirectTo ? { emailRedirectTo } : undefined,
  });

  if (error) {
    return { error: error.message, needsEmailConfirmation: false };
  }

  return {
    error: null,
    needsEmailConfirmation: !data.session,
  };
}

export async function upsertMyProfile(input: ProfileInput) {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { error: 'Supabase is not configured.' };
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    return { error: 'Your session is invalid or expired. Please sign in again.' };
  }

  const { error } = await supabase.from('profiles').upsert(
    {
      id: userData.user.id,
      username: input.username.trim().toLowerCase(),
      display_name: input.displayName.trim(),
      bio: input.bio.trim() || null,
    },
    { onConflict: 'id' },
  );

  if (error) {
    if (error.code === '23505') {
      return { error: 'That contributor handle is already taken.' };
    }
    return { error: error.message };
  }

  return { error: null };
}

