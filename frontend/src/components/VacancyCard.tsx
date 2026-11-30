import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import type { Vacancy } from '../types';
import { formatDate } from '../utils/formatDate';
import { VerifiedBadge } from './VerifiedBadge';

/** A vacancy in a list. The action is the button shown on the card, such as "Save" or "Remove". */
export function VacancyCard({ vacancy, action }: { vacancy: Vacancy; action?: ReactNode }) {
  const { t, i18n } = useTranslation();

  return (
    <article className="card flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 break-words">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 className="text-lg font-semibold">
            <Link to={`/vacancies/${vacancy.id}`} className="hover:text-primary">
              {vacancy.title}
            </Link>
          </h2>
          {vacancy.verified && <VerifiedBadge />}
        </div>
        <p className="mt-1 text-sm">{vacancy.employer}</p>
        <p className="mt-1 text-sm text-muted">
          {[
            t(`majors.${vacancy.major}`),
            vacancy.location,
            formatDate(vacancy.deadline, i18n.language),
          ].join(' · ')}
        </p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </article>
  );
}
