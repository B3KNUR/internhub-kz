import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

const VALUE_POINTS = ['beginner', 'checked', 'sorted'] as const;

export function HomePage() {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-16 py-8 sm:py-16">
      <section className="flex flex-col items-center gap-5 text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{t('app.name')}</h1>
        <p className="text-xl font-medium text-primary">{t('home.tagline')}</p>
        <p className="max-w-xl text-muted">{t('home.description')}</p>
        <Link to="/vacancies" className="btn btn-primary mt-2 px-6 py-3">
          {t('home.browse')}
        </Link>
      </section>
      <ul className="grid gap-4 sm:grid-cols-3">
        {VALUE_POINTS.map((point) => (
          <li key={point} className="card">
            <h2 className="font-semibold">{t(`home.points.${point}.title`)}</h2>
            <p className="mt-2 text-sm text-muted">{t(`home.points.${point}.text`)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
