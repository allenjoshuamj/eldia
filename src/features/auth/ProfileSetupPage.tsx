import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Input, Label, Textarea } from '@/components/ui/FormFields';
import { StatusBanner, SurfaceCard } from '@/components/ui/Surface';
import { useAuth } from '@/features/auth/useAuth';
import {
  upsertMyProfile,
  validateProfileInput,
} from '@/features/auth/authService';

export function ProfileSetupPage() {
  const navigate = useNavigate();
  const { profile, refreshProfile } = useAuth();

  const [username, setUsername] = useState(profile?.username ?? '');
  const [displayName, setDisplayName] = useState(profile?.display_name ?? '');
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [fieldErrors, setFieldErrors] = useState<{
    username?: string;
    displayName?: string;
    bio?: string;
  }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (profile) {
      setUsername(profile.username);
      setDisplayName(profile.display_name);
      setBio(profile.bio ?? '');
    }
  }, [profile]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSavedMessage(null);

    const errors = validateProfileInput({ username, displayName, bio });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    const { error } = await upsertMyProfile({ username, displayName, bio });
    setSubmitting(false);

    if (error) {
      setSubmitError(error);
      return;
    }

    await refreshProfile();
    setSavedMessage('Contributor profile saved.');
    navigate('/archive', { replace: true });
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
          Contributor Identity
        </p>
        <h1 className="font-display mt-2 text-3xl text-[var(--foreground)]">
          {profile ? 'Edit Contributor Profile' : 'Complete Your Profile'}
        </h1>
        <p className="mt-2 text-sm text-[var(--foreground-muted)]">
          Choose how your name appears on manuscripts you choose to publish.
          Private notes remain visible only to you.
        </p>
      </div>

      <SurfaceCard>
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {submitError && <StatusBanner tone="error">{submitError}</StatusBanner>}
          {savedMessage && (
            <StatusBanner tone="success">{savedMessage}</StatusBanner>
          )}

          <div>
            <Label htmlFor="profile-username">Handle</Label>
            <Input
              id="profile-username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. aeliana_scribe"
              aria-invalid={Boolean(fieldErrors.username)}
            />
            <p className="mt-1 text-xs text-[var(--foreground-muted)]">
              3–24 lowercase letters, numbers, or underscores.
            </p>
            {fieldErrors.username && (
              <p className="mt-1 text-xs text-[var(--danger)]">
                {fieldErrors.username}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="profile-display-name">Display Name</Label>
            <Input
              id="profile-display-name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Aeliana of Rivendell"
              aria-invalid={Boolean(fieldErrors.displayName)}
            />
            {fieldErrors.displayName && (
              <p className="mt-1 text-xs text-[var(--danger)]">
                {fieldErrors.displayName}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="profile-bio">Biography (optional)</Label>
            <Textarea
              id="profile-bio"
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Fields of study, interests, or archival focus..."
              aria-invalid={Boolean(fieldErrors.bio)}
            />
            {fieldErrors.bio && (
              <p className="mt-1 text-xs text-[var(--danger)]">
                {fieldErrors.bio}
              </p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Saving profile...' : 'Save profile'}
          </Button>
        </form>
      </SurfaceCard>
    </div>
  );
}
