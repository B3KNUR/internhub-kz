import { readSession } from '../auth/session';

const API_BASE = '/api';

export class ApiError extends Error {
  /** HTTP status, or 0 when the server could not be reached. */
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

type UnauthorizedListener = () => void;

let onUnauthorized: UnauthorizedListener = () => {};

/** Lets the auth context react when the server rejects the stored token. */
export function setUnauthorizedListener(listener: UnauthorizedListener): void {
  onUnauthorized = listener;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  /** Send the bearer token. Public endpoints omit it, so an expired token cannot break them. */
  authenticated?: boolean;
}

export async function apiRequest<T = void>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, authenticated = false } = options;
  const headers: Record<string, string> = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (authenticated) {
    const session = readSession();
    if (session) {
      headers.Authorization = `Bearer ${session.token}`;
    }
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'Network error');
  }

  if (!response.ok) {
    if (response.status === 401 && authenticated) {
      onUnauthorized();
    }
    const error = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new ApiError(response.status, error?.error ?? response.statusText);
  }

  return (response.status === 204 ? undefined : await response.json()) as T;
}
