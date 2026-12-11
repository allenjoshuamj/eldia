import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Input, Label } from '@/components/ui/FormFields';
import { StatusBanner, SurfaceCard } from '@/components/ui/Surface';
import { useAuth } from '@/features/auth/useAuth';
import { signInWithEmail } from '@/features/auth/authService';

interface LocationState {
  from?: string;
  expired?: boolean;
}

export function SignInPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { status } = useAuth();
  const state = (location.state as LocationState | null) ?? null;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (status === 'authenticated') {
    navigate(state?.from || '/archive', { replace: true });
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const nextErrors: { email?: string; password?: string } = {};
    if (!email.trim()) {
      nextErrors.email = 'Enter your email address.';
    }
    if (!password) {
      nextErrors.password = 'Enter your password.';
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    const { error } = await signInWithEmail(email, password);
    setSubmitting(false);

    if (error) {
      setSubmitError(error);
      return;
    }

    navigate(state?.from || '/archive', { replace: true });
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="mb-8 text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
          Contributor Entry
        </p>
        <h1 className="font-display mt-2 text-3xl text-[var(--foreground)]">
          Enter Eldia
        </h1>
        <p className="mt-2 text-sm text-[var(--foreground-muted)]">
          Sign in to open your personal archive and manuscripts.
        </p>
      </div>

      {state?.expired && (
        <StatusBanner tone="info" className="mb-6">
          Your previous session expired. Sign in again to continue.
        </StatusBanner>
      )}

      {status === 'unconfigured' && (
        <StatusBanner tone="error" className="mb-6">
          Supabase is not configured. Add <code>VITE_SUPABASE_URL</code> and{' '}
          <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> to <code>.env.local</code>.
        </StatusBanner>
      )}

      <SurfaceCard>
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {submitError && <StatusBanner tone="error">{submitError}</StatusBanner>}

          <div>
            <Label htmlFor="signin-email">Email</Label>
            <Input
              id="signin-email"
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
            <Label htmlFor="signin-password">Password</Label>
            <Input
              id="signin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
            />
            {fieldErrors.password && (
              <p className="mt-1.5 text-xs text-[var(--danger)]">
                {fieldErrors.password}
              </p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={submitting || status === 'unconfigured'}
          >
            {submitting ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-[var(--foreground-muted)]">
          New to Eldia?{' '}
          <Link
            to="/sign-up"
            className="text-[var(--accent)] hover:text-[var(--accent-hover)] underline underline-offset-4"
          >
            Create a contributor account
          </Link>
        </p>
      </SurfaceCard>
    </div>
  );
}
