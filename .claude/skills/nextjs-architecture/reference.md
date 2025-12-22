# Next.js 2025 Architecture Reference

This file summarizes key practices for this project:

## Rendering

- Mix SSR, SSG, ISR, and CSR per page (hybrid rendering).
- Use SSR or SSG for anything SEO-sensitive or content-heavy.
- Use CSR sparingly for highly interactive or real-time-only sections.

## Server vs Client components

- `app/[locale]/**/page.tsx` and `app/[locale]/**/layout.tsx` are server components.
- Client components live in `components/**` with `"use client"` and can use hooks.

## Internationalization (i18n)

This project uses `next-intl` v4.x for translations. **All user-facing text must be translated.**

### Key Rules

1. **All pages under `[locale]` segment**: `app/[locale]/...`
2. **Call `setRequestLocale(locale)`** at the start of every page/layout
3. **Use `useTranslations(namespace)`** for accessing translations
4. **Use navigation from `@/i18n/navigation`** instead of `next/link`
5. **Add keys to both `en.json` and `nb.json`** when creating new text

### Quick Reference

```tsx
// Server Component
import { useTranslations } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';

export default function Page({ params }: Props) {
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations('Namespace');
  return <h1>{t('key')}</h1>;
}

// Client Component  
'use client';
import { useTranslations } from 'next-intl';

export function Component() {
  const t = useTranslations('Namespace');
  return <button>{t('action')}</button>;
}

// Navigation
import { Link, useRouter } from '@/i18n/navigation';
```

### Translation File Structure

```
messages/
├── en.json    # English (default)
└── nb.json    # Norwegian Bokmål
```

## State

- Start with `useState`, `useReducer`, `useContext`.
- Introduce external state libraries only when justified by complexity.

## Performance

- Prefer server fetching and streaming over client-only fetch + spinners.
- Use `<Image />` with lazy loading; dynamically import heavy widgets.
- Avoid unnecessary client bundles for static/marketing content.

## Folder conventions for this repo

- `app/[locale]/(auth)` for Clerk auth pages
- `app/[locale]/(dashboard)` for authenticated dashboard
- `app/[locale]/e/[publicId]` for public guest event view
- `app/api/` for API routes (outside locale segment)
- `components/ui` for shared UI primitives (shadcn)
- `components/[feature]` for feature-specific components
- `lib/**` for domain logic and shared helpers
- `i18n/**` for internationalization config
- `messages/**` for translation JSON files

For scaffolding, see the templates in `templates/`.
