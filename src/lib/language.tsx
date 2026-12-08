import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocales } from 'expo-localization';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import type { Translations } from '@/i18n/en';
import { isLanguage, type Language, TRANSLATIONS } from '@/i18n/languages';

type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: Translations;
};

const STORAGE_KEY = 'language:v1';

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [chosen, setChosen] = useState<Language>();
  const deviceLanguage = useLocales()[0].languageCode;
  const language = chosen ?? (isLanguage(deviceLanguage) ? deviceLanguage : 'en');

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (!cancelled && isLanguage(saved)) setChosen((current) => current ?? saved);
      })
      .catch((error) => console.warn('Could not load the saved language', error));
    return () => {
      cancelled = true;
    };
  }, []);

  const setLanguage = (next: Language) => {
    setChosen(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch((error) =>
      console.warn('Could not save the language', error),
    );
  };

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
