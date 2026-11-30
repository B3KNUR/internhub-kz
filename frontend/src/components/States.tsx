import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { errorKey } from '../api/errorKey';

export function LoadingState() {
  const { t } = useTranslation();
  return (
    <div role="status" className="card text-center text-sm text-muted">
      {t('common.loading')}
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const { t } = useTranslation();
  return (
    <div role="alert" className="card flex flex-col items-center gap-4 text-center">
      <p className="text-sm text-danger">{t(errorKey(error))}</p>
      <button type="button" className="btn btn-secondary" onClick={onRetry}>
        {t('common.retry')}
      </button>
    </div>
  );
}

export function EmptyState({ message, action }: { message: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-4 text-center">
      <p className="text-sm text-muted">{message}</p>
      {action}
    </div>
  );
}
