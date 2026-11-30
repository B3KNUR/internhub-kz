// These rules mirror the backend validation, so users see problems before submitting.

const MIN_PASSWORD_LENGTH = 8;
/** BCrypt ignores anything beyond 72 bytes, so the server rejects longer passwords. */
const MAX_PASSWORD_BYTES = 72;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+$/;
const URL_PATTERN = /^https?:\/\/\S+$/i;

/** Field name to translation key of its error message. */
export type FieldErrors<T> = Partial<Record<keyof T, string>>;

export const required = (value: string) => (value.trim() ? undefined : 'validation.required');

export const email = (value: string) =>
  required(value) ?? (EMAIL_PATTERN.test(value.trim()) ? undefined : 'validation.email');

export const newPassword = (value: string) => {
  if (value.length < MIN_PASSWORD_LENGTH) {
    return 'validation.passwordShort';
  }
  return new TextEncoder().encode(value).length > MAX_PASSWORD_BYTES ? 'validation.passwordLong' : undefined;
};

export const webUrl = (value: string) =>
  required(value) ?? (URL_PATTERN.test(value.trim()) ? undefined : 'validation.url');

/** Drops the fields that passed, and returns null when everything did. */
export function collectErrors<T>(errors: FieldErrors<T>): FieldErrors<T> | null {
  const failed = Object.entries(errors).filter(([, error]) => error);
  return failed.length ? (Object.fromEntries(failed) as FieldErrors<T>) : null;
}
