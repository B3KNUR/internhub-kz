import { useTranslation } from 'react-i18next';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { LANGUAGES } from '../i18n';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `text-sm font-medium hover:text-primary ${isActive ? 'text-primary' : 'text-text'}`;

function LanguageSwitch() {
  const { t, i18n } = useTranslation();
  return (
    <div role="group" aria-label={t('header.language')} className="flex rounded-lg border p-0.5">
      {LANGUAGES.map((language) => (
        <button
          key={language}
          type="button"
          lang={language}
          aria-pressed={i18n.language === language}
          className={`rounded-md px-2 py-1 text-xs font-semibold uppercase ${
            i18n.language === language ? 'bg-primary-soft text-primary' : 'text-muted hover:text-text'
          }`}
          onClick={() => void i18n.changeLanguage(language)}
        >
          {language}
        </button>
      ))}
    </div>
  );
}

function AccountLinks() {
  const { t } = useTranslation();
  const { session, signOut } = useAuth();

  if (!session) {
    return (
      <>
        <NavLink to="/login" className={navLinkClass}>
          {t('header.logIn')}
        </NavLink>
        <Link to="/register" className="btn btn-primary">
          {t('header.signUp')}
        </Link>
      </>
    );
  }

  return (
    <>
      {session.role === 'ADMIN' ? (
        <NavLink to="/admin" className={navLinkClass}>
          {t('header.admin')}
        </NavLink>
      ) : (
        <>
          <span className="max-w-[12rem] truncate text-sm text-muted">{session.fullName}</span>
          <NavLink to="/me/saved" className={navLinkClass}>
            {t('header.saved')}
          </NavLink>
        </>
      )}
      <button type="button" className="btn btn-secondary" onClick={signOut}>
        {t('header.logOut')}
      </button>
    </>
  );
}

export function Header() {
  const { t } = useTranslation();

  return (
    <header className="border-b bg-surface">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3">
        <Link to="/" className="text-lg font-bold tracking-tight">
          {t('app.name')}
        </Link>
        <nav className="flex flex-1 flex-wrap items-center gap-x-4 gap-y-3">
          <NavLink to="/vacancies" className={navLinkClass}>
            {t('header.vacancies')}
          </NavLink>
          <div className="ml-auto flex flex-wrap items-center justify-end gap-x-4 gap-y-3">
            <LanguageSwitch />
            <AccountLinks />
          </div>
        </nav>
      </div>
    </header>
  );
}
