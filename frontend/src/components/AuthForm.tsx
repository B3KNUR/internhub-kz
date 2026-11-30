import type { FormEvent, ReactNode } from 'react';

interface AuthFormProps {
  title: string;
  submitLabel: string;
  submitting: boolean;
  /** Message for a request that the server rejected. */
  error: string | null;
  footer: ReactNode;
  onSubmit: () => void;
  children: ReactNode;
}

/** The shared card of the login and registration pages. */
export function AuthForm({ title, submitLabel, submitting, error, footer, onSubmit, children }: AuthFormProps) {
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <div className="mx-auto max-w-md">
      <form noValidate className="card flex flex-col gap-5" onSubmit={handleSubmit}>
        <h1 className="page-title">{title}</h1>
        {error && (
          <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
            {error}
          </p>
        )}
        {children}
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitLabel}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-muted">{footer}</p>
    </div>
  );
}
