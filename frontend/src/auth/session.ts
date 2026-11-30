import type { Session } from '../types';

export const SESSION_STORAGE_KEY = 'internhub.session';

function isExpired(token: string): boolean {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const { exp } = JSON.parse(atob(payload)) as { exp: number };
    return exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

/** Returns the stored session, or null when there is none or its token has expired. */
export function readSession(): Session | null {
  try {
    const stored = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!stored) {
      return null;
    }
    const session = JSON.parse(stored) as Session;
    return isExpired(session.token) ? null : session;
  } catch {
    return null;
  }
}

export function writeSession(session: Session | null): void {
  if (session) {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } else {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  }
}
