import { en } from './locales/en';

// Localization foundation. A real i18n runtime (i18next) is wired in a later phase.
export const resources = { en: { translation: en } } as const;
export const defaultLocale = 'en';
