import { useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { BookOpen, Compass, Feather, LogOut, Menu, User, X } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/Button';
import { useAuth } from '@/features/auth/useAuth';
import { cn } from '@/lib/utils/cn';

const navItems = [
  { to: '/library', label: 'The Grand Library', icon: BookOpen },
  { to: '/archive', label: 'My Archive', icon: Feather },
  { to: '/observatory', label: 'The Observatory', icon: Compass },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { status, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)] text-[var(--foreground)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded focus:bg-[var(--accent)] focus:px-3 focus:py-1.5 focus:text-sm focus:text-[#101812]"
      >
        Skip to main content
      </a>

      <header className="border-b border-[var(--border)] bg-[var(--background)]/95 sticky top-0 z-40">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-[var(--foreground)] hover:text-[var(--accent)] transition-colors"
          >
            <BookOpen className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <span className="font-display text-lg tracking-[0.14em] uppercase">
              Eldia
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors',
                    isActive
                      ? 'bg-[var(--surface)] text-[var(--accent)] border border-[var(--border)]'
                      : 'text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface)]/60 border border-transparent',
                  )
                }
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2">
            {status === 'authenticated' ? (
              <>
                <Link
                  to="/profile/setup"
                  className="flex items-center gap-2 rounded-md px-3 py-1.5 text-sm text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface)] transition-colors"
                >
                  <User className="h-4 w-4 text-[var(--accent-muted)]" aria-hidden="true" />
                  <span>{profile?.display_name ?? 'Profile'}</span>
                </Link>
                <Button variant="ghost" size="sm" onClick={handleSignOut}>
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Sign out</span>
                </Button>
              </>
            ) : (
              <>
                <Link to="/sign-in" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
                  Sign in
                </Link>
                <Link to="/sign-up" className={buttonVariants({ variant: 'primary', size: 'sm' })}>
                  Join Eldia
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="md:hidden inline-flex items-center justify-center rounded-md p-2 text-[var(--foreground-muted)] hover:bg-[var(--surface)] hover:text-[var(--foreground)]"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div
            id="mobile-nav"
            className="md:hidden border-t border-[var(--border)] bg-[var(--surface)] px-4 py-4 space-y-2"
          >
            <nav aria-label="Mobile" className="space-y-1">
              {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm',
                      isActive
                        ? 'bg-[var(--background)] text-[var(--accent)] border border-[var(--border)]'
                        : 'text-[var(--foreground-muted)] hover:text-[var(--foreground)]',
                    )
                  }
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>

            <div className="pt-3 border-t border-[var(--border)] flex flex-col gap-2">
              {status === 'authenticated' ? (
                <>
                  <Link
                    to="/profile/setup"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-[var(--foreground)]"
                  >
                    <User className="h-4 w-4 text-[var(--accent-muted)]" aria-hidden="true" />
                    <span>{profile?.display_name ?? 'Complete profile'}</span>
                  </Link>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleSignOut}
                    className="justify-start"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Sign out</span>
                  </Button>
                </>
              ) : (
                <div className="flex gap-2">
                  <Link
                    to="/sign-in"
                    onClick={() => setMobileOpen(false)}
                    className={buttonVariants({ variant: 'secondary', size: 'sm', className: 'flex-1' })}
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/sign-up"
                    onClick={() => setMobileOpen(false)}
                    className={buttonVariants({ variant: 'primary', size: 'sm', className: 'flex-1' })}
                  >
                    Join Eldia
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <footer className="border-t border-[var(--border-subtle)] py-8 px-4 sm:px-6">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--foreground-muted)]">
          <p className="font-editorial italic text-sm text-[var(--foreground-muted)]">
            Eldia — An archive for the curious. A sanctuary for knowledge.
          </p>
          <p>Private by default. Published by choice.</p>
        </div>
      </footer>
    </div>
  );
}
