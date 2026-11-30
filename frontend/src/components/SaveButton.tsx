import { useTranslation } from 'react-i18next';

interface SaveButtonProps {
  saved: boolean;
  busy: boolean;
  onClick: () => void;
}

export function SaveButton({ saved, busy, onClick }: SaveButtonProps) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      className={`btn ${saved ? 'btn-soft' : 'btn-secondary'}`}
      aria-pressed={saved}
      disabled={busy}
      onClick={onClick}
    >
      {t(saved ? 'vacancy.saved' : 'vacancy.save')}
    </button>
  );
}
