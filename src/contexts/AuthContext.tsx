import { useCallback, useState, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import type { UserProfile } from '../types';
import { AuthContext, type AuthState } from './authContextCore';

const PORTFOLIO_USER = {
  id: '00000000-0000-4000-8000-000000000001',
  email: 'visitor@safelinked.demo',
};

const DEFAULT_PROFILE: UserProfile = {
  id: PORTFOLIO_USER.id,
  name: 'Portfolio Visitor',
  role: 'senior',
  suburb: 'Melbourne',
  font_size: 'normal',
  high_contrast: false,
  created_at: '2026-04-09T11:34:00.000Z',
  updated_at: '2026-04-09T11:34:00.000Z',
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    session: { user: PORTFOLIO_USER },
    user: PORTFOLIO_USER,
    profile: DEFAULT_PROFILE,
    loading: false,
  });

  const fetchProfile = useCallback(async (userId: string) => {
    const { data } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    return data as UserProfile | null;
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!state.user) return;
    const profile = await fetchProfile(state.user.id);
    setState(prev => ({ ...prev, profile }));
  }, [state.user, fetchProfile]);

  const signUp = async (_email: string, _password: string, name: string, role: 'senior' | 'worker') => {
    void _email;
    void _password;
    setState(previous => ({ ...previous, profile: { ...DEFAULT_PROFILE, name, role } }));
    return { error: null };
  };

  const signIn = async (_email: string, _password: string) => {
    void _email;
    void _password;
    return { error: null };
  };

  const signOut = async () => {
    setState({ session: { user: PORTFOLIO_USER }, user: PORTFOLIO_USER, profile: DEFAULT_PROFILE, loading: false });
  };

  return (
    <AuthContext.Provider value={{ ...state, signUp, signIn, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}
