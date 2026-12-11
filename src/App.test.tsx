import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '@/App';

vi.mock('@/lib/supabase/client', () => ({
  isSupabaseConfigured: true,
  getSupabaseClient: () => ({
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
      getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
      onAuthStateChange: vi.fn().mockReturnValue({
        data: { subscription: { unsubscribe: vi.fn() } },
      }),
      signOut: vi.fn().mockResolvedValue({ error: null }),
    },
    from: vi.fn(),
  }),
}));

describe('Eldia MVP 1 Foundation', () => {
  it('renders the Eldia landing page and primary navigation', () => {
    window.history.pushState({}, '', '/');
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /an archive for the curious/i }),
    ).toBeInTheDocument();

    const primaryNav = screen.getByRole('navigation', { name: 'Primary' });
    expect(
      within(primaryNav).getByRole('link', { name: 'The Grand Library' }),
    ).toBeInTheDocument();
    expect(
      within(primaryNav).getByRole('link', { name: 'My Archive' }),
    ).toBeInTheDocument();
    expect(
      within(primaryNav).getByRole('link', { name: 'The Observatory' }),
    ).toBeInTheDocument();
  });

  it('redirects unauthenticated users from private archive to sign-in', async () => {
    window.history.pushState({}, '', '/archive');
    render(<App />);

    expect(
      await screen.findByRole('heading', { name: 'Enter Eldia' }),
    ).toBeInTheDocument();
  });

  it('validates empty sign-in fields on submit', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/sign-in');
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(screen.getByText('Enter your email address.')).toBeInTheDocument();
    expect(screen.getByText('Enter your password.')).toBeInTheDocument();
  });
});
