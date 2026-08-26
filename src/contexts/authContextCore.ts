import { createContext } from 'react';
import type { UserProfile } from '../types';

export interface PortfolioUser {
  id: string;
  email: string;
}

export interface PortfolioSession {
  user: PortfolioUser;
}

export interface AuthState {
  session: PortfolioSession | null;
  user: PortfolioUser | null;
  profile: UserProfile | null;
  loading: boolean;
}

export interface AuthContextValue extends AuthState {
  signUp: (email: string, password: string, name: string, role: 'senior' | 'worker') => Promise<{ error: string | null }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
