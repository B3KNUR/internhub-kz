import { useState } from 'react';
import { errorKey } from '../api/errorKey';
import { useAuth } from '../auth/AuthContext';
import type { Session } from '../types';
import { collectErrors, type FieldErrors } from '../utils/validation';

interface Options<T> {
  initialValues: T;
  validate: (values: T) => FieldErrors<T>;
  submit: (values: T) => Promise<Session>;
  /** Translation keys for statuses that have a special meaning on this form. */
  errorOverrides: Record<number, string>;
}

/** Values, validation and submission for forms that sign the user in. */
export function useAuthForm<T>({ initialValues, validate, submit, errorOverrides }: Options<T>) {
  const { signIn } = useAuth();
  const [values, setValues] = useState(initialValues);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<T>>({});
  const [submitErrorKey, setSubmitErrorKey] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const setValue = <K extends keyof T>(field: K, value: T[K]) => {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = async () => {
    const errors = collectErrors(validate(values));
    setFieldErrors(errors ?? {});
    setSubmitErrorKey(null);
    if (errors) {
      return;
    }
    setSubmitting(true);
    try {
      signIn(await submit(values));
    } catch (error) {
      setSubmitErrorKey(errorKey(error, errorOverrides));
      setSubmitting(false);
    }
  };

  return { values, setValue, fieldErrors, submitErrorKey, submitting, handleSubmit };
}
