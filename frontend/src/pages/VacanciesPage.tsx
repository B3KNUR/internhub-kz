import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { getProfile } from '../api/auth';
import { getVacancies } from '../api/vacancies';
import { useAuth } from '../auth/AuthContext';
import { Checkbox, MajorField } from '../components/FormFields';
import { SaveButton } from '../components/SaveButton';
import { EmptyState, ErrorState, LoadingState } from '../components/States';
import { VacancyCard } from '../components/VacancyCard';
import { useAsync } from '../hooks/useAsync';
import { useSaveToggle } from '../hooks/useSaveToggle';
import { isMajor } from '../types';

/** URL value for an explicit "all majors" choice, which overrides a student's own major. */
const ALL_MAJORS = 'ALL';

export function VacanciesPage() {
  const { t } = useTranslation();
  const { session } = useAuth();
  const [params, setParams] = useSearchParams();
  const save = useSaveToggle();

  // The filters live in the URL, so they survive a reload and the back button
  const majorParam = params.get('major');
  const noExperience = params.get('noExperience') === 'true';
  const verifiedOnly = params.get('verifiedOnly') === 'true';

  // Without a choice in the URL, a student starts with their own major
  const needsProfile = session?.role === 'STUDENT' && majorParam === null;
  const loadProfile = useCallback(
    () => (needsProfile ? getProfile() : Promise.resolve(null)),
    [needsProfile],
  );
  const profile = useAsync(loadProfile);
  const waitingForProfile = needsProfile && profile.loading;

  const selected = majorParam ?? profile.data?.major;
  const major = isMajor(selected) ? selected : null;

  const loadVacancies = useCallback(
    () =>
      waitingForProfile
        ? new Promise<never>(() => {}) // stays in the loading state until the major is known
        : getVacancies({ major, noExperience, verifiedOnly }),
    [waitingForProfile, major, noExperience, verifiedOnly],
  );
  const vacancies = useAsync(loadVacancies);

  const setFilter = (name: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value === null) {
      next.delete(name);
    } else {
      next.set(name, value);
    }
    setParams(next, { replace: true });
  };

  const renderResults = () => {
    if (vacancies.loading) {
      return <LoadingState />;
    }
    if (vacancies.error || !vacancies.data) {
      return <ErrorState error={vacancies.error} onRetry={vacancies.reload} />;
    }
    if (vacancies.data.length === 0) {
      return <EmptyState message={t('vacancies.empty')} />;
    }
    return (
      <ul className="flex flex-col gap-4">
        {vacancies.data.map((vacancy) => (
          <li key={vacancy.id}>
            <VacancyCard
              vacancy={vacancy}
              action={
                save.available && (
                  <SaveButton
                    saved={save.isSaved(vacancy.id)}
                    busy={save.isBusy(vacancy.id)}
                    onClick={() => save.toggle(vacancy.id)}
                  />
                )
              }
            />
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <h1 className="page-title">{t('vacancies.title')}</h1>
      <div className="grid items-start gap-6 md:grid-cols-[16rem_minmax(0,1fr)]">
        <aside aria-label={t('vacancies.filters')} className="card flex flex-col gap-5">
          <MajorField
            label={t('fields.major')}
            placeholder={t('vacancies.allMajors')}
            value={major ?? ''}
            disabled={waitingForProfile}
            onChange={(event) => setFilter('major', event.target.value || ALL_MAJORS)}
          />
          <Checkbox
            label={t('vacancies.noExperience')}
            checked={noExperience}
            onChange={(checked) => setFilter('noExperience', checked ? 'true' : null)}
          />
          <Checkbox
            label={t('vacancies.verifiedOnly')}
            checked={verifiedOnly}
            onChange={(checked) => setFilter('verifiedOnly', checked ? 'true' : null)}
          />
        </aside>
        <section aria-live="polite">{renderResults()}</section>
      </div>
    </div>
  );
}
