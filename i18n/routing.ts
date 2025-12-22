import { defineRouting } from 'next-intl/routing';

export const locales = ['en', 'nb'] as const;
export type Locale = (typeof locales)[number];

export const routing = defineRouting({
  // All supported locales
  locales,

  // Default locale when none matches
  defaultLocale: 'en',
});
