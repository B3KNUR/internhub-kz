import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/States';

export function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <EmptyState
      message={t('notFound.message')}
      action={
        <Link to="/" className="btn btn-primary">
          {t('notFound.home')}
        </Link>
      }
    />
  );
}
