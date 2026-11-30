import { useCallback, useEffect, useState } from 'react';

interface Result<T> {
  source: () => Promise<T>;
  data?: T;
  error?: unknown;
}

/**
 * Runs an async loader and tracks its result. The loader must be stable (wrap it in useCallback);
 * a new loader starts a new request and results of older ones are ignored.
 */
export function useAsync<T>(load: () => Promise<T>) {
  const [result, setResult] = useState<Result<T>>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    load().then(
      (data) => active && setResult({ source: load, data }),
      (error: unknown) => active && setResult({ source: load, error }),
    );
    return () => {
      active = false;
    };
  }, [load, attempt]);

  const reload = useCallback(() => {
    setResult(undefined);
    setAttempt((count) => count + 1);
  }, []);

  /** Edits the loaded data in place, for example after deleting an item. */
  const update = useCallback((change: (data: T) => T) => {
    setResult((previous) =>
      previous?.data === undefined ? previous : { ...previous, data: change(previous.data) },
    );
  }, []);

  const current = result?.source === load ? result : undefined;

  return {
    data: current?.data,
    error: current?.error,
    loading: current === undefined,
    reload,
    update,
  };
}
