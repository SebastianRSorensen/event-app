# CLAUDE.md – Project Context for Claude Code

## Project Overview

This is an **Event Coordinator** web application built with Next.js. It allows hosts to create events (like dinner parties or potlucks) and share them with guests via a public link. Guests can RSVP and claim items to bring without needing to log in.

**Read `docs/plan.md` for the full implementation plan, database schema, and detailed specifications.**

**Read `docs/DESIGN_SYSTEM.md` for colors, typography, spacing, and component patterns.**

**Read `docs/INTERNATIONALIZATION.md` for i18n implementation with next-intl.**

---

## Design Principles

This app is for **friends and family gatherings**—not enterprise software. The design should feel:

1. **Warm & Inviting** – Violet/indigo primary (social, not corporate blue)
2. **Scannable** – Easy to digest at a glance, especially on mobile
3. **Celebratory** – Success states should feel like small celebrations
4. **Uncluttered** – Generous whitespace, clarity over density
5. **Accessible** – WCAG AA compliant, 44px touch targets

### Key Visual Patterns

- **RSVP Status Colors**: Green (confirmed), Amber (maybe), Rose (declined)
- **Item Claim Progress**: Visual progress bar showing X of Y claimed
- **Guest Avatars**: Colored initials derived from guest name
- **Empty States**: Friendly illustrations with clear calls-to-action

See `docs/DESIGN_SYSTEM.md` for complete color variables, typography scale, and component patterns.

---

## Tech Stack

- **Framework**: Next.js 15+ with App Router
- **Language**: TypeScript (strict mode)
- **Auth**: Clerk (hosts only, guests are unauthenticated)
- **Database**: PostgreSQL with Prisma ORM
- **Styling**: Tailwind CSS + shadcn/ui components
- **Validation**: Zod
- **i18n**: next-intl v4.x (English + Norwegian)

---

## Commands

```bash
# Development
pnpm dev              # Start dev server (localhost:3000)

# Database
pnpm prisma migrate dev    # Run migrations
pnpm prisma generate       # Generate Prisma client
pnpm prisma studio         # Open Prisma Studio GUI

# Build
pnpm build            # Production build
pnpm start            # Start production server

# Linting
pnpm lint             # Run ESLint

# i18n
pnpm i18n:validate    # Validate translation files
```

---

## Project Structure

```
src/
├── app/                    # Next.js App Router (SERVER by default)
│   └── [locale]/           # All pages under locale segment
│       ├── (auth)/         # Clerk auth pages (sign-in, sign-up)
│       ├── (dashboard)/    # Protected routes (requires Clerk auth)
│       ├── e/[publicId]/   # Public guest view (no auth)
│       └── layout.tsx      # Root locale layout with NextIntlClientProvider
│   └── api/                # API routes (outside locale segment)
├── components/             # React components
│   ├── ui/                 # shadcn/ui components
│   └── [feature]/          # Feature-specific client components
├── i18n/                   # Internationalization config
│   ├── routing.ts          # Locale routing configuration
│   ├── request.ts          # Request-scoped i18n config
│   └── navigation.ts       # Localized navigation helpers
├── lib/                    # Utilities and shared code
│   ├── db.ts               # Prisma client singleton
│   ├── utils.ts            # Helper functions
│   └── validations/        # Zod schemas
├── messages/               # Translation files
│   ├── en.json             # English translations
│   └── nb.json             # Norwegian translations
├── types/                  # TypeScript type definitions
└── proxy.ts                # Middleware for locale routing (Next.js 16+)
```

---

## Internationalization (i18n) Rules

This project uses **next-intl v4.x** for internationalization. **All user-facing text must be translated.**

### Supported Locales

- `en` - English (default)
- `nb` - Norwegian Bokmål

### Key Rules

1. **All pages under `[locale]` segment**: Routes are structured as `app/[locale]/...`

2. **Always call `setRequestLocale(locale)`** at the start of every page/layout before using translations:
   ```tsx
   const { locale } = use(params);
   setRequestLocale(locale);
   const t = useTranslations('Namespace');
   ```

3. **Use `useTranslations(namespace)`** for accessing translations in both server and client components

4. **Use navigation from `@/i18n/navigation`** instead of `next/link` and `next/navigation`:
   ```tsx
   import { Link, useRouter, redirect } from '@/i18n/navigation';
   ```

5. **Add keys to both translation files** when creating new text:
   - `messages/en.json`
   - `messages/nb.json`

6. **Use ICU syntax for plurals and interpolation**:
   ```json
   {
     "guests": "{count, plural, =0 {No guests} =1 {1 guest} other {# guests}}",
     "hostedBy": "Hosted by {name}"
   }
   ```

### Translation Namespace Convention

Organize translations by feature:
```json
{
  "Common": { ... },
  "Navigation": { ... },
  "Dashboard": { ... },
  "Event": { "form": { ... }, "items": { ... } },
  "Guest": { "rsvp": { ... }, "claim": { ... } }
}
```

### Adding New Translations

1. Add keys to both `messages/en.json` and `messages/nb.json`
2. Use the translation in your component:
   ```tsx
   const t = useTranslations('Event.form');
   return <label>{t('title')}</label>;
   ```

---

## Next.js 2025 Architecture Rules

### 1. Server Components by Default

- All `app/**/page.tsx` and `app/**/layout.tsx` files are **Server Components**
- **NEVER** add `"use client"` to page.tsx or layout.tsx files
- **NEVER** use `useState`, `useEffect`, or browser APIs in pages/layouts
- Fetch data directly in server components using `async/await`

```tsx
// app/[locale]/(dashboard)/dashboard/page.tsx - SERVER COMPONENT
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { EventList } from "@/components/dashboard/event-list";

export default async function DashboardPage({ params }: Props) {
  const { locale } = use(params);
  setRequestLocale(locale);
  
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const t = useTranslations('Dashboard');

  // Fetch data on the server - no useEffect needed!
  const events = await db.event.findMany({
    where: { hostId: userId },
    orderBy: { dateTime: "asc" },
  });

  // Pass data to client components as props
  return (
    <div>
      <h1>{t('title')}</h1>
      <EventList events={events} />
    </div>
  );
}
```

### 2. Client Components in Separate Files

Any component that uses React hooks, browser APIs, or handles interactive UI **must** be in a separate file with `"use client"` at the top.

```tsx
// components/dashboard/event-list.tsx - CLIENT COMPONENT
"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { EventCard } from "./event-card";
import type { Event } from "@prisma/client";

interface EventListProps {
  events: Event[];
}

export function EventList({ events }: EventListProps) {
  const t = useTranslations('Dashboard.eventCard');
  const [filter, setFilter] = useState<string>("");
  
  return (/* ... */);
}
```

**Component placement:**
- `app/**` → Server components (pages, layouts, route composition)
- `components/**` → Reusable UI (mix of server and client components)
- `lib/**` → Shared utilities, pure functions, types

### 3. Rendering Strategy Selection

Choose the right strategy for each route:

| Strategy | When to Use | Implementation |
|----------|-------------|----------------|
| **SSR** | Personalized data, SEO-critical, frequently changing | Default for server components with dynamic data |
| **SSG** | Static content, marketing pages, docs | `export const dynamic = "force-static"` |
| **ISR** | Semi-static content with scheduled updates | `export const revalidate = 60` |
| **CSR** | Real-time data, auth-gated dashboards, no SEO need | Client component with `useEffect`/SWR |

```tsx
// Static landing page - SSG
// app/[locale]/page.tsx
export const dynamic = "force-static";

// Event list that changes often - SSR (default)
// app/[locale]/(dashboard)/dashboard/page.tsx
// No config needed, SSR is default for dynamic data

// Public event page - ISR (revalidate every 60s)
// app/[locale]/e/[publicId]/page.tsx
export const revalidate = 60;
```

### 4. Data Fetching Patterns

**Server-side fetching (preferred):**
```tsx
// In server components - fetch directly
export default async function Page() {
  const data = await db.event.findMany(); // Runs on server
  return <Component data={data} />;
}
```

**API routes for mutations:**
```tsx
// Use Server Actions or API routes for mutations
// app/api/events/route.ts
export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const validated = createEventSchema.parse(body);

  const event = await db.event.create({
    data: { ...validated, hostId: userId },
  });

  return NextResponse.json(event, { status: 201 });
}
```

---

## Coding Conventions

### General

- Use TypeScript for all files (`.ts`, `.tsx`)
- Prefer named exports over default exports (except for pages)
- Use `async/await` over `.then()` chains
- Handle errors explicitly with try/catch in API routes

### File Naming

- Components: `kebab-case.tsx` (e.g., `event-card.tsx`)
- Client components: Place in `components/[feature]/` with `"use client"`
- Utilities: `kebab-case.ts` (e.g., `format-date.ts`)
- Types: `kebab-case.ts` or colocate with related code

### Styling

- Use Tailwind CSS utility classes
- Use `cn()` helper from `@/lib/utils` for conditional classes
- Follow mobile-first responsive design
- Use shadcn/ui component variants where available

```tsx
import { cn } from "@/lib/utils";

<div className={cn(
  "rounded-lg border p-4",
  isActive && "border-primary bg-primary/5"
)} />
```

---

## Key Implementation Notes

### Authentication Flow

- Hosts must sign in with Clerk to create/manage events
- Guests access events via `/e/[publicId]` without auth
- Middleware protects `/dashboard/*` and `/api/events/*` routes
- Public routes under `/api/public/*` have no auth

### Event Access Model

- Events have both `id` (internal) and `publicId` (UUID for sharing)
- Host routes use `id` for lookups (with ownership verification)
- Guest routes use `publicId` for lookups (no auth)

---

## Environment Variables

Required in `.env.local`:

```
DATABASE_URL="postgresql://user:pass@host:5432/dbname"
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_..."
CLERK_SECRET_KEY="sk_..."
NEXT_PUBLIC_CLERK_SIGN_IN_URL="/sign-in"
NEXT_PUBLIC_CLERK_SIGN_UP_URL="/sign-up"
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL="/dashboard"
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL="/dashboard"
```

---

## Testing Checklist

When implementing features, verify:

- [ ] TypeScript compiles with no errors
- [ ] Pages and layouts are server components (no `"use client"`)
- [ ] Client logic is extracted to `components/**`
- [ ] All user-facing text uses translations (no hardcoded strings)
- [ ] Translation keys exist in both `en.json` and `nb.json`
- [ ] Pages call `setRequestLocale(locale)` before translations
- [ ] Navigation uses `@/i18n/navigation` helpers
- [ ] Protected routes redirect unauthenticated users
- [ ] Public routes work without auth
- [ ] Form validation shows errors correctly
- [ ] API returns appropriate status codes
- [ ] UI is responsive on mobile
- [ ] Loading states are shown during async operations
- [ ] Error states are handled gracefully

---

## Helpful Resources

- [Next.js App Router Docs](https://nextjs.org/docs/app)
- [React Server Components](https://nextjs.org/docs/app/building-your-application/rendering/server-components)
- [next-intl Documentation](https://next-intl.dev/docs/getting-started/app-router)
- [Clerk Next.js Quickstart](https://clerk.com/docs/quickstarts/nextjs)
- [Prisma with Next.js](https://www.prisma.io/docs/guides/nextjs)
- [shadcn/ui Components](https://ui.shadcn.com/docs/components)
- [Zod Documentation](https://zod.dev/)
