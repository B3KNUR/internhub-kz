import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { ApiError } from '../api/client';
import { getVacancy } from '../api/vacancies';
import { SaveButton } from '../components/SaveButton';
import { EmptyState, ErrorState, LoadingState } from '../components/States';
import { VerifiedBadge } from '../components/VerifiedBadge';
import { useAsync } from '../hooks/useAsync';
import { useSaveToggle } from '../hooks/useSaveToggle';
import { formatDate } from '../utils/formatDate';

export function VacancyDetailsPage() {
  const { t, i18n } = useTranslation();
  const { id = '' } = useParams();
  const save = useSaveToggle();
  const load = useCallback(() => getVacancy(id), [id]);
  const { data: vacancy, error, loading, reload } = useAsync(load);

  const backLink = (
    <Link to="/vacancies" className="self-start text-sm font-medium text-primary">
      ← {t('details.back')}
    </Link>
  );

  if (loading) {
    return <LoadingState />;
  }
  // 400 means the id in the address is not a number
  if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
    return <EmptyState message={t('details.notFound')} action={backLink} />;
  }
  if (error || !vacancy) {
    return <ErrorState error={error} onRetry={reload} />;
  }

  const rows = [
    ['employer', vacancy.employer],
    ['location', vacancy.location],
    ['description', vacancy.description],
    ['requirements', vacancy.requirements],
    ['experience', t(vacancy.experienceRequired ? 'details.experienceRequired' : 'details.noExperience')],
    ['deadline', formatDate(vacancy.deadline, i18n.language)],
    ['pay', vacancy.pay],
  ] as const;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4">
      {backLink}
      <article className="card flex flex-col gap-6 break-words">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="page-title">{vacancy.title}</h1>
          {vacancy.verified && <VerifiedBadge />}
        </div>
        <dl className="divide-y border-y">
          {rows.map(([field, value]) => (
            <div key={field} className="grid gap-1 py-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
              <dt className="text-sm text-muted">{t(`fields.${field}`)}</dt>
              <dd className="whitespace-pre-line text-sm">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap gap-3">
          <a href={vacancy.applyUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
            {t('details.apply')}
          </a>
          {save.available && (
            <SaveButton
              saved={save.isSaved(vacancy.id)}
              busy={save.isBusy(vacancy.id)}
              onClick={() => save.toggle(vacancy.id)}
            />
          )}
        </div>
      </article>
    </div>
  );
}
