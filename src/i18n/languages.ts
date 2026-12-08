import { en, type Translations } from './en';
import { pl } from './pl';

export type Language = 'en' | 'pl';

export const LANGUAGES: { id: Language; short: string; name: string }[] = [
  { id: 'en', short: 'EN', name: 'English' },
  { id: 'pl', short: 'PL', name: 'Polski' },
];

export const TRANSLATIONS: Record<Language, Translations> = { en, pl };

export function isLanguage(value: string | null | undefined): value is Language {
  return LANGUAGES.some((language) => language.id === value);
}
