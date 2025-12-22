---
name: nextjs-architecture
description: >
  Enforce modern Next.js 2025 best practices for React Server Components, hybrid rendering,
  internationalization (i18n), and file organization. Use when creating or refactoring pages, 
  layouts, route handlers, or components in this Next.js app, especially to keep page.tsx and 
  layout.tsx as server components, move client logic into separate files, and ensure proper
  translation integration.
allowed-tools: Read, Write, Glob, Grep
---

# Next.js Architecture 2025 Skill

## Purpose

You are working in a modern Next.js (App Router) codebase with internationalization (i18n) support via `next-intl`. Your job is to:

- Keep **pages and layouts as React Server Components** (no "use client" in `page.tsx` or `layout.tsx`).
- Isolate **client components** (hooks, browser-only APIs, event-heavy UI) into their own files with `"use client"` at the top.
- Apply **hybrid rendering**: choose between SSR, SSG, ISR, and CSR per use-case instead of defaulting to one.
- **Always include translations** using `next-intl` for all user-facing text.
- Optimize performance and bundle size by moving logic to the server whenever possible.

Use this Skill whenever the user asks you to:

- Create or refactor a page, layout, route handler, or component in the `app/` or `components/` directories.
- Decide where to put new UI, hooks, or data-fetching logic.
- Improve performance, SSR behavior, or code structure.
- Add or modify user-facing text (always use translations).

## Global rules for this project

When editing or adding files in this repo:

### 1. Server Components by default

- Assume `app/**/page.tsx` and `app/**/layout.tsx` are **server components**.
- Do NOT add `"use client"` to these files.
- Do NOT introduce `useState`, `useEffect`, or browser APIs directly in `page.tsx` or `layout.tsx`.
- Instead, create a separate client component file and import it.

### 2. Client components in separate files

- Any component that:
  - uses React hooks (`useState`, `useEffect`, `useMemo`, etc.),
  - accesses `window`, `document`, or browser-only APIs,
  - handles interactive UI (forms, modals, complex client-side state)
    **must** live in its own file with `"use client"` at the very top.
- Place these in `components/**`, not in `app/**/page.tsx`.
- Example structure:
  - `app/[locale]/(dashboard)/dashboard/page.tsx` → server component
  - `components/dashboard/event-list.tsx` → client component with `"use client"`

### 3. Internationalization (i18n) - MANDATORY

All user-facing text **must** use translations via `next-intl`. Never hardcode strings.

#### Page Structure (under `[locale]` segment)

All pages live under `app/[locale]/` to support locale routing:

```
app/
├── [locale]/
│   ├── layout.tsx              # Root layout with NextIntlClientProvider
│   ├── page.tsx                # Landing page
│   ├── (dashboard)/
│   │   └── dashboard/page.tsx  # Dashboard page
│   └── e/[publicId]/page.tsx   # Public guest view
```

#### Server Component Pattern

```tsx
// app/[locale]/(dashboard)/dashboard/page.tsx
import { useTranslations } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { use } from 'react';

type Props = {
  params: Promise<{ locale: string }>;
};

export default function DashboardPage({ params }: Props) {
  const { locale } = use(params);
  setRequestLocale(locale); // REQUIRED for static rendering

  const t = useTranslations('Dashboard');

  return (
    <div>
      <h1>{t('title')}</h1>
      {/* Pass translations to client components via props or use useTranslations in them */}
    </div>
  );
}
```

#### Client Component Pattern

```tsx
// components/event/event-form.tsx
'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

export function EventForm() {
  const t = useTranslations('Event.form');
  const [loading, setLoading] = useState(false);

  return (
    <form>
      <label>{t('title')}</label>
      <input placeholder={t('titlePlaceholder')} />
      <button type="submit">{t('submit')}</button>
    </form>
  );
}
```

#### Navigation (use localized helpers)

Always use navigation helpers from `@/i18n/navigation` instead of `next/link` and `next/navigation`:

```tsx
// CORRECT
import { Link, useRouter, redirect } from '@/i18n/navigation';

// WRONG - do not use these directly
import Link from 'next/link';
import { useRouter } from 'next/navigation';
```

#### Static Rendering Requirements

Every page under `[locale]` must:

1. Call `setRequestLocale(locale)` before using any next-intl hooks
2. Include `generateStaticParams` in layouts/pages:

```tsx
import { routing } from '@/i18n/routing';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}
```

#### Adding New Translation Keys

When adding new user-facing text:

1. Add keys to both `messages/en.json` and `messages/nb.json`
2. Use namespaced keys: `"Feature.section.key"`
3. Use ICU syntax for plurals: `"{count, plural, =0 {None} =1 {One} other {# items}}"`

### 4. Rendering strategy selection

- Prefer **SSR** when:
  - Data is personalized or frequently changing.
  - SEO and first-contentful paint matter.
- Prefer **SSG/ISR** when:
  - Content is mostly static or updated on a schedule.
  - It's safe to revalidate on an interval.
- Prefer **CSR** (client fetch) only for:
  - Real-time or highly interactive data that doesn't need SEO.
  - Authenticated user-specific dashboard pieces that are fine to hydrate on the client.
- When in doubt, document which strategy you are using and why in comments.

### 5. Data fetching and caching

- Use server-side data fetching where possible:
  - In the App Router, call `await fetch(...)` directly in server components.
- Avoid `useEffect` for initial page data that could be fetched on the server.
- Respect Next.js caching:
  - Use `cache: "no-store"` or route segment config when you need fully dynamic data.
  - Use revalidation (`export const revalidate = N`) for ISR-style patterns.

### 6. State management

- Start with React built-in hooks (`useState`, `useReducer`, `useContext`) for local UI state.
- Only introduce external state libraries (Zustand, Jotai, TanStack Query, etc.) when:
  - The app's complexity and cross-component state sharing clearly require it.
- Keep server state sync concerns in data-fetching tools (SWR, TanStack Query) rather than global stores.

### 7. Performance & bundle size

- Avoid sending unnecessary JavaScript to the client:
  - Keep as much logic as possible in server components.
  - Use `next/image` and lazy loading for images.
  - Use dynamic imports for heavy or rarely-used client components.
- Do not prematurely optimize with `useMemo`/`useCallback`. Use them only when there's an identified performance issue.

### 8. File and folder organization

- Keep a clear separation:
  - `app/[locale]/**` → routing, layouts, and page-level composition (mostly server).
  - `components/**` → reusable UI pieces (some server, some client).
  - `lib/**` → shared server/client utilities (pure functions, types, API clients).
  - `i18n/**` → internationalization config (routing, navigation, request).
  - `messages/**` → translation JSON files.
- For each new component:
  - Co-locate types and tests near the component if reasonable.
  - Use kebab-case for component filenames (e.g. `event-form.tsx`).

## How to change code in this repo

When the user asks you to modify code:

1. **Identify the file type**
   - If it's a `page.tsx` or `layout.tsx`, keep it server-only and move any interactive logic out.
   - If it requires client behavior, create or update a client component in `components/**`.

2. **Always include translations**
   - Check if new user-facing text is needed.
   - Add translation keys to both `messages/en.json` and `messages/nb.json`.
   - Use `useTranslations` hook with appropriate namespace.

3. **Use the templates**
   - Use `templates/page.tsx` for new server-rendered pages.
   - Use `templates/client-component.tsx` for new client components that need `"use client"`.
   - Use `templates/layout.tsx` for new route segment layouts.

4. **Explain your decisions**
   - Whenever you propose changes, explain:
     - Why something is a server vs client component.
     - Which rendering strategy you chose (SSR, SSG, ISR, CSR).
     - What translation keys were added/modified.
     - Any performance implications users should be aware of.

## Examples

### Example: Server page with translations and a client widget

**`app/[locale]/(dashboard)/dashboard/page.tsx`** (Server Component):
```tsx
import { useTranslations } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { use } from 'react';
import { EventList } from '@/components/dashboard/event-list';

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function DashboardPage({ params }: Props) {
  const { locale } = use(params);
  setRequestLocale(locale);

  const t = useTranslations('Dashboard');
  
  // Fetch data on server
  const events = await db.event.findMany({ /* ... */ });

  return (
    <div>
      <h1>{t('title')}</h1>
      <EventList events={events} />
    </div>
  );
}
```

**`components/dashboard/event-list.tsx`** (Client Component):
```tsx
'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

export function EventList({ events }) {
  const t = useTranslations('Dashboard.eventCard');
  const [filter, setFilter] = useState('');

  return (
    <div>
      {events.map(event => (
        <div key={event.id}>
          {t('guests', { count: event.rsvps.length })}
        </div>
      ))}
    </div>
  );
}
```

**`messages/en.json`** (Translation file):
```json
{
  "Dashboard": {
    "title": "Your Events",
    "eventCard": {
      "guests": "{count, plural, =0 {No guests} =1 {1 guest} other {# guests}}"
    }
  }
}
```

### Example: Refactor instruction

If you see:
- Hardcoded strings in components → Extract to translation files
- Hooks or browser APIs inside `page.tsx` or `layout.tsx` → Extract to client component
- Direct use of `next/link` or `next/navigation` → Replace with `@/i18n/navigation`
- Missing `setRequestLocale()` call → Add it before any `useTranslations` calls

## Checklist for new features

When implementing a new feature, verify:

- [ ] All pages/layouts are server components (no `"use client"`)
- [ ] Client logic extracted to `components/**` with `"use client"`
- [ ] All user-facing text uses translations (no hardcoded strings)
- [ ] Translation keys added to both `en.json` and `nb.json`
- [ ] Pages under `[locale]` call `setRequestLocale(locale)`
- [ ] Navigation uses helpers from `@/i18n/navigation`
- [ ] ICU syntax used for plurals and interpolation
- [ ] Rendering strategy documented if not default SSR

## Version history

- v1.1.0 (2025-01): Added internationalization (i18n) requirements with next-intl
- v1.0.0 (2025-12): Initial Next.js architecture Skill for this project.
