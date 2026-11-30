import { useTranslation } from 'react-i18next';

export function VerifiedBadge() {
  const { t } = useTranslation();
  return (
    <span className="inline-flex shrink-0 items-center rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-medium text-primary">
      {t('vacancy.verified')}
    </span>
  );
}
