import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Input, Label } from '@/components/ui/FormFields';
import { StatusBanner, SurfaceCard } from '@/components/ui/Surface';
import { useAuth } from '@/features/auth/useAuth';
import { signUpWithEmail } from '@/features/auth/authService';

export function SignUpPage() {
  const navigate = useNavigate();
  const { status } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmationSent, setConfirmationSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const nextErrors: {
      email?: string;
      password?: string;
      confirmPassword?: string;
    } = {};

    if (!email.trim() || !email.includes('@')) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.';
    }
    if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    const { error, needsEmailConfirmation } = await signUpWithEmail(
      email,
      password,
    );
    setSubmitting(false);

    if (error) {
      setSubmitError(error);
      return;
    }

    if (needsEmailConfirmation) {
      setConfirmationSent(true);
      return;
    }

    navigate('/profile/setup', { replace: true });
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="mb-8 text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
          New Contributor
        </p>
        <h1 className="font-display mt-2 text-3xl text-[var(--foreground)]">
          Join the Archive
        </h1>
        <p className="mt-2 text-sm text-[var(--foreground-muted)]">
          Create your account to begin preserving manuscripts privately or
          sharing them with the Grand Library.
        </p>
      </div>

      <SurfaceCard>
        {confirmationSent ? (
          <div className="space-y-4 text-center">
            <StatusBanner tone="success">
              Confirmation link sent to <strong>{email}</strong>. Verify your
              email, then sign in to complete your contributor profile.
            </StatusBanner>
            <Link
              to="/sign-in"
              className="inline-block text-sm text-[var(--accent)] hover:text-[var(--accent-hover)] underline underline-offset-4"
            >
              Return to sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {submitError && (
              <StatusBanner tone="error">{submitError}</StatusBanner>
            )}

            <div>
              <Label htmlFor="signup-email">Email</Label>
              <Input
                id="signup-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="scholar@eldia.archive"
                aria-invalid={Boolean(fieldErrors.email)}
              />
              {fieldErrors.email && (
                <p className="mt-1.5 text-xs text-[var(--danger)]">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="signup-password">Password</Label>
              <Input
                id="signup-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                aria-invalid={Boolean(fieldErrors.password)}
              />
              {fieldErrors.password && (
                <p className="mt-1.5 text-xs text-[var(--danger)]">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="signup-confirm">Confirm password</Label>
              <Input
                id="signup-confirm"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                aria-invalid={Boolean(fieldErrors.confirmPassword)}
              />
              {fieldErrors.confirmPassword && (
                <p className="mt-1.5 text-xs text-[var(--danger)]">
                  {fieldErrors.confirmPassword}
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={submitting || status === 'unconfigured'}
            >
              {submitting ? 'Creating account...' : 'Create account'}
            </Button>
          </form>
        )}

        <p className="mt-6 text-center text-xs text-[var(--foreground-muted)]">
          Already a contributor?{' '}
          <Link
            to="/sign-in"
            className="text-[var(--accent)] hover:text-[var(--accent-hover)] underline underline-offset-4"
          >
            Sign in
          </Link>
        </p>
      </SurfaceCard>
    </div>
  );
}
