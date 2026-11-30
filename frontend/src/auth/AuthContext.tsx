import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { setUnauthorizedListener } from '../api/client';
import type { Role, Session } from '../types';
import { readSession, SESSION_STORAGE_KEY, writeSession } from './session';

interface AuthContextValue {
  session: Session | null;
  signIn: (session: Session) => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** The page a user lands on after signing in. */
export function homePathFor(role: Role): string {
  return role === 'ADMIN' ? '/admin' : '/vacancies';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(readSession);

  const signIn = useCallback((next: Session) => {
    writeSession(next);
    setSession(next);
  }, []);

  const signOut = useCallback(() => {
    writeSession(null);
    setSession(null);
  }, []);

  useEffect(() => {
    setUnauthorizedListener(signOut);
  }, [signOut]);

  // Keeps other open tabs in step when the user logs in or out
  useEffect(() => {
    const syncSession = (event: StorageEvent) => {
      if (event.key === SESSION_STORAGE_KEY) {
        setSession(readSession());
      }
    };
    window.addEventListener('storage', syncSession);
    return () => window.removeEventListener('storage', syncSession);
  }, []);

  const value = useMemo(() => ({ session, signIn, signOut }), [session, signIn, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
