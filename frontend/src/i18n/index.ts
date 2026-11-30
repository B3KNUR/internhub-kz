import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import ru from './ru.json';

export const LANGUAGES = ['en', 'ru'] as const;

type Language = (typeof LANGUAGES)[number];

const STORAGE_KEY = 'internhub.language';

function storedLanguage(): Language {
  const stored = localStorage.getItem(STORAGE_KEY) as Language | null;
  return stored && LANGUAGES.includes(stored) ? stored : 'en';
}

function applyToDocument(language: string): void {
  document.documentElement.lang = language;
  document.title = i18n.t('app.name');
}

i18n.on('languageChanged', (language) => {
  localStorage.setItem(STORAGE_KEY, language);
  applyToDocument(language);
});

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, ru: { translation: ru } },
  lng: storedLanguage(),
  fallbackLng: 'en',
  // React already escapes rendered text
  interpolation: { escapeValue: false },
});

export default i18n;
