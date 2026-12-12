import { useLocales } from 'expo-localization';
import { createContext, use, type ReactNode } from 'react';

import type { Translations } from '@/i18n/en';
import { isLanguage, type Language, TRANSLATIONS } from '@/i18n/languages';
import { usePreference } from '@/lib/use-storage';

type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: Translations;
};

const STORAGE_KEY = 'language:v1';

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [chosen, setLanguage] = usePreference(STORAGE_KEY, isLanguage);
  const deviceLanguage = useLocales()[0].languageCode;
  const language = chosen ?? (isLanguage(deviceLanguage) ? deviceLanguage : 'en');

  return (
    <LanguageContext value={{ language, setLanguage, t: TRANSLATIONS[language] }}>
      {children}
    </LanguageContext>
  );
}

export function useLanguage(): LanguageContextValue {
  const value = use(LanguageContext);
  if (!value) throw new Error('useLanguage must be used inside LanguageProvider');
  return value;
}
