import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/client';
import {
  AuthContext,
  type AuthContextValue,
  type AuthStatus,
} from '@/features/auth/useAuth';
import type { Profile } from '@/types/database';

export function AuthProvider({ children }: { children: ReactNode }) {
  const supabase = getSupabaseClient();
  const [status, setStatus] = useState<AuthStatus>(() =>
    isSupabaseConfigured ? 'loading' : 'unconfigured',
  );
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const loadProfile = useCallback(
    async (userId: string) => {
      if (!supabase) return;
      setProfileLoading(true);
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('id, username, display_name, bio, avatar_url, created_at, updated_at')
          .eq('id', userId)
          .maybeSingle();

        if (!error) {
          setProfile(data as Profile | null);
        }
      } finally {
        setProfileLoading(false);
      }
    },
    [supabase],
  );

  const refreshProfile = useCallback(async () => {
    if (user) {
      await loadProfile(user.id);
    }
  }, [loadProfile, user]);

  useEffect(() => {
    if (!supabase) {
      setStatus('unconfigured');
      return;
    }

    let isMounted = true;

    const initializeAuth = async () => {
      const { data, error } = await supabase.auth.getSession();
      if (!isMounted) return;

      if (error) {
        setStatus('unauthenticated');
        setSession(null);
        setUser(null);
        return;
      }

      const activeSession = data.session;
      if (!activeSession) {
        setStatus('unauthenticated');
        setSession(null);
        setUser(null);
        return;
      }

      const { data: userResult, error: userError } = await supabase.auth.getUser();
      if (!isMounted) return;

      if (userError || !userResult.user) {
        setStatus('expired');
        setSession(null);
        setUser(null);
        return;
      }

      setSession(activeSession);
      setUser(userResult.user);
      setStatus('authenticated');
      void loadProfile(userResult.user.id);
    };

    void initializeAuth();

    const { data: subscription } = supabase.auth.onAuthStateChange(
      (event, nextSession) => {
        if (!isMounted) return;

        if (event === 'SIGNED_OUT') {
          setSession(null);
          setUser(null);
          setProfile(null);
          setStatus('unauthenticated');
          return;
        }

        if (event === 'TOKEN_REFRESHED' && !nextSession) {
          setSession(null);
          setUser(null);
          setProfile(null);
          setStatus('expired');
          return;
        }

        if (nextSession?.user) {
          setSession(nextSession);
          setUser(nextSession.user);
          setStatus('authenticated');
          void loadProfile(nextSession.user.id);
        } else {
          setSession(null);
          setUser(null);
          setProfile(null);
          setStatus('unauthenticated');
        }
      },
    );

    return () => {
      isMounted = false;
      subscription.subscription.unsubscribe();
    };
  }, [loadProfile, supabase]);

  const signOut = useCallback(async (): Promise<{ error: string | null }> => {
    if (!supabase) {
      return { error: 'Supabase is not configured.' };
    }
    const { error } = await supabase.auth.signOut();
    if (error) {
      return { error: error.message };
    }
    setSession(null);
    setUser(null);
    setProfile(null);
    setStatus('unauthenticated');
    return { error: null };
  }, [supabase]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      session,
      profile,
      profileLoading,
      refreshProfile,
      signOut,
    }),
    [status, user, session, profile, profileLoading, refreshProfile, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
