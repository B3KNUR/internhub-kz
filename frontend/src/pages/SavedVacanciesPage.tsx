import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { errorKey } from '../api/errorKey';
import { getSavedVacancies, removeSavedVacancy } from '../api/vacancies';
import { EmptyState, ErrorState, LoadingState } from '../components/States';
import { useToast } from '../components/ToastProvider';
import { VacancyCard } from '../components/VacancyCard';
import { useAsync } from '../hooks/useAsync';

export function SavedVacanciesPage() {
  const { t } = useTranslation();
  const showToast = useToast();
  const saved = useAsync(getSavedVacancies);
  const [removingId, setRemovingId] = useState<number | null>(null);

  const remove = async (id: number) => {
    setRemovingId(id);
    try {
      await removeSavedVacancy(id);
      saved.update((vacancies) => vacancies.filter((vacancy) => vacancy.id !== id));
      showToast('toast.removed');
    } catch (error) {
      showToast(errorKey(error), 'error');
    } finally {
      setRemovingId(null);
    }
  };

  const renderResults = () => {
    if (saved.loading) {
      return <LoadingState />;
    }
    if (saved.error || !saved.data) {
      return <ErrorState error={saved.error} onRetry={saved.reload} />;
    }
    if (saved.data.length === 0) {
      return (
        <EmptyState
          message={t('saved.empty')}
          action={
            <Link to="/vacancies" className="btn btn-primary">
              {t('home.browse')}
            </Link>
          }
        />
      );
    }
    return (
      <ul className="flex flex-col gap-4">
        {saved.data.map((vacancy) => (
          <li key={vacancy.id}>
            <VacancyCard
              vacancy={vacancy}
              action={
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={removingId === vacancy.id}
                  onClick={() => remove(vacancy.id)}
                >
                  {t('saved.remove')}
                </button>
              }
            />
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <h1 className="page-title">{t('saved.title')}</h1>
      {renderResults()}
    </div>
  );
}
