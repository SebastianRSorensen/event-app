# CLAUDE.local.md – Project-Specific Instructions

This file contains instructions that apply to every session in this project.

## Before Starting Any Implementation

**ALWAYS** read the following skill files before implementing or planning features:

1. **`.claude/skills/nextjs-architecture/SKILL.md`** – Architecture rules, server/client component patterns, and i18n requirements
2. **`docs/DESIGN_SYSTEM.md`** – Colors, typography, spacing, and component patterns
3. **`docs/INTERNATIONALIZATION.md`** – Full i18n implementation guide with next-intl

## Critical Rules for This Project

### Internationalization (i18n)

- ✅ All user-facing text MUST use translations via `useTranslations()`
- ✅ All pages live under `app/[locale]/` segment
- ✅ Every page must call `setRequestLocale(locale)` before using translations
- ✅ Use `Link`, `useRouter` from `@/i18n/navigation` (NOT from `next/link`)
- ✅ Add translation keys to BOTH `messages/en.json` and `messages/nb.json`
- ❌ NEVER hardcode user-facing strings

### Architecture

- ✅ `page.tsx` and `layout.tsx` are ALWAYS server components
- ✅ Client logic goes in `components/**/*.tsx` with `"use client"`
- ✅ Data fetching happens on the server, passed as props to client components
- ❌ NEVER add `"use client"` to page.tsx or layout.tsx
- ❌ NEVER use useState/useEffect in pages or layouts

### Code Quality

- ✅ TypeScript strict mode – no `any` types
- ✅ Zod validation for all API inputs
- ✅ Proper error handling in API routes
- ✅ Mobile-first responsive design
- ✅ WCAG AA accessibility standards

## Quick Reference

```tsx
// Server Component (page.tsx)
import { useTranslations } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';

export default function Page({ params }: Props) {
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations('Namespace');
  // ...
}

// Client Component
'use client';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '@/i18n/navigation';
// ...

// Translation file (messages/en.json)
{
  "Namespace": {
    "title": "Title",
    "count": "{count, plural, =0 {None} =1 {One} other {# items}}"
  }
}
```
