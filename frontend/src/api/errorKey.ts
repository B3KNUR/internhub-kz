import { ApiError } from './client';

const KEYS_BY_STATUS: Record<number, string> = {
  0: 'errors.network',
  400: 'errors.invalid',
  401: 'errors.unauthorized',
  403: 'errors.forbidden',
  404: 'errors.notFound',
  409: 'errors.conflict',
};

/**
 * Maps a failed request to a translation key. Server messages are in English, so they are never
 * shown directly. Pass overrides when a status means something more specific on a screen.
 */
export function errorKey(error: unknown, overrides: Record<number, string> = {}): string {
  if (!(error instanceof ApiError)) {
    return 'errors.unknown';
  }
  return overrides[error.status] ?? KEYS_BY_STATUS[error.status] ?? 'errors.server';
}
