# Internationalization (i18n) Guide

This document outlines how to implement internationalization in the Event Coordinator application using `next-intl` v4.x with Next.js 16+ App Router.

---

## Overview

We use **next-intl** (v4.6+) for internationalization with Next.js 16+ because it:
- Is designed specifically for Next.js App Router
- Supports both Server and Client Components
- Provides type-safe translations with TypeScript
- Handles ICU message syntax (plurals, dates, numbers)
- Offers built-in routing with locale prefixes
- Is performance-optimized (translations load on server only)

---

## Tech Stack

| Package | Version | Purpose |
|---------|---------|---------|
| `next-intl` | ^4.6.0 | Core i18n library |
| `next` | ^16.0.0 | Framework |
| TypeScript | ^5.0.0 | Type safety |

---

## Installation

```bash
pnpm add next-intl
```

---

## Project Structure

After implementing i18n, the project structure will look like this:

```
src/
├── i18n/
│   ├── routing.ts          # Routing configuration (locales, default)
│   ├── request.ts          # Request-scoped config for Server Components
│   └── navigation.ts       # Localized navigation helpers
│
├── app/
│   ├── [locale]/           # All pages move under [locale] segment
│   │   ├── layout.tsx      # Root layout with NextIntlClientProvider
│   │   ├── page.tsx        # Landing page
│   │   ├── (auth)/
│   │   │   ├── sign-in/[[...sign-in]]/page.tsx
│   │   │   └── sign-up/[[...sign-up]]/page.tsx
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx
│   │   │   ├── dashboard/page.tsx
│   │   │   └── events/
│   │   │       ├── new/page.tsx
│   │   │       └── [id]/
│   │   │           ├── page.tsx
│   │   │           └── edit/page.tsx
│   │   └── e/[publicId]/   # Public guest view
│   │       └── page.tsx
│   │
│   └── api/                # API routes stay outside [locale]
│       └── ...
│
├── messages/               # Translation files
│   ├── en.json
│   ├── nb.json             # Norwegian Bokmål
│   └── ...
│
├── proxy.ts                # Middleware for locale routing (Next.js 16+)
│
└── global.d.ts             # TypeScript augmentation for type-safe translations
```

---

## Implementation Steps

### Step 1: Define Supported Locales

Create the routing configuration:

```typescript
// src/i18n/routing.ts
import { defineRouting } from 'next-intl/routing';

export const locales = ['en', 'nb'] as const;
export type Locale = (typeof locales)[number];

export const routing = defineRouting({
  // All supported locales
  locales,
  
  // Default locale when none matches
  defaultLocale: 'en',
  
  // Optional: Localized pathnames for SEO
  // pathnames: {
  //   '/': '/',
  //   '/about': {
  //     en: '/about',
  //     nb: '/om-oss'
  //   }
  // }
});
```

---

### Step 2: Create Navigation Helpers

These replace Next.js navigation APIs with locale-aware versions:

```typescript
// src/i18n/navigation.ts
import { createNavigation } from 'next-intl/navigation';
import { routing } from './routing';

// Use these instead of next/link and next/navigation
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
```

---

### Step 3: Configure Request Handler

This provides translations to Server Components:

```typescript
// src/i18n/request.ts
import { getRequestConfig } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { routing } from './routing';

export default getRequestConfig(async ({ requestLocale }) => {
  // Validate the incoming locale
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
    
    // Optional: Default formats for dates/numbers
    formats: {
      dateTime: {
        short: {
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        },
        long: {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          hour: 'numeric',
          minute: 'numeric'
        }
      },
      number: {
        compact: {
          notation: 'compact'
        }
      }
    },
    
    // Optional: Default timezone
    timeZone: 'Europe/Oslo'
  };
});
```

---

### Step 4: Configure Next.js Plugin

Update `next.config.ts` to use the next-intl plugin:

```typescript
// next.config.ts
import { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const nextConfig: NextConfig = {
  // Your existing config
};

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

export default withNextIntl(nextConfig);
```

---

### Step 5: Create Proxy

Next.js 16+ uses `proxy.ts` (replaces the old `middleware.ts`) to handle locale routing:

```typescript
// src/proxy.ts
import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware(routing);

export const config = {
  // Match all pathnames except:
  // - API routes (/api/...)
  // - Next.js internals (/_next/...)
  // - Static files (*.ico, *.png, etc.)
  matcher: '/((?!api|_next|_vercel|.*\\..*).*)'
};
```

---

### Step 6: Update Root Layout

Move the root layout into `[locale]` and wrap with provider:

```typescript
// src/app/[locale]/layout.tsx
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { ClerkProvider } from '@clerk/nextjs';

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  
  // Validate locale
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // Enable static rendering
  setRequestLocale(locale);

  // Get messages for client components
  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body>
        <ClerkProvider>
          <NextIntlClientProvider messages={messages}>
            {children}
          </NextIntlClientProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
```

---

### Step 7: Create Translation Files

Create JSON files for each locale:

```json
// messages/en.json
{
  "Common": {
    "appName": "Event Coordinator",
    "loading": "Loading...",
    "error": "Something went wrong",
    "save": "Save",
    "cancel": "Cancel",
    "delete": "Delete",
    "edit": "Edit",
    "back": "Back",
    "copyLink": "Copy link",
    "linkCopied": "Link copied!"
  },
  "Navigation": {
    "dashboard": "Dashboard",
    "newEvent": "New Event",
    "signIn": "Sign In",
    "signOut": "Sign Out"
  },
  "Landing": {
    "hero": {
      "title": "Event coordination made simple",
      "subtitle": "Create events, share with guests, coordinate who brings what — all without the group chat chaos.",
      "cta": "Get Started"
    }
  },
  "Dashboard": {
    "title": "Your Events",
    "empty": {
      "title": "No events yet",
      "description": "Create your first event to get started.",
      "cta": "Create Event"
    },
    "eventCard": {
      "guests": "{count, plural, =0 {No guests} =1 {1 guest} other {# guests}}",
      "items": "{count, plural, =0 {No items} =1 {1 item} other {# items}}"
    }
  },
  "Event": {
    "create": {
      "title": "Create Event",
      "success": "Event created successfully"
    },
    "edit": {
      "title": "Edit Event",
      "success": "Event updated successfully"
    },
    "form": {
      "title": "Event title",
      "titlePlaceholder": "e.g., Tapas Night at John's",
      "description": "Description",
      "descriptionPlaceholder": "What's the occasion?",
      "dateTime": "Date and time",
      "location": "Location",
      "locationPlaceholder": "e.g., 123 Main St"
    },
    "share": {
      "title": "Share this event",
      "description": "Send this link to your guests"
    },
    "items": {
      "title": "Items to bring",
      "add": "Add item",
      "empty": "No items added yet",
      "name": "Item name",
      "namePlaceholder": "e.g., Chips",
      "category": "Category",
      "quantity": "Quantity needed",
      "claimed": "{claimed} of {total} claimed",
      "remaining": "{count} remaining"
    },
    "delete": {
      "title": "Delete event",
      "confirm": "Are you sure you want to delete this event? This action cannot be undone.",
      "success": "Event deleted"
    }
  },
  "Guest": {
    "event": {
      "hostedBy": "Hosted by {name}"
    },
    "rsvp": {
      "title": "RSVP",
      "yourName": "Your name",
      "namePlaceholder": "Enter your name",
      "status": "Are you coming?",
      "yes": "Yes, I'll be there!",
      "no": "Sorry, can't make it",
      "maybe": "Maybe",
      "guestCount": "How many people (including you)?",
      "submit": "Submit RSVP",
      "update": "Update RSVP",
      "success": "RSVP submitted!"
    },
    "claim": {
      "title": "Claim item",
      "yourName": "Your name",
      "quantity": "How many will you bring?",
      "submit": "Claim",
      "success": "Item claimed!",
      "unclaim": "Remove claim"
    },
    "guestList": {
      "title": "Guest List",
      "empty": "No RSVPs yet",
      "totalAttending": "{count, plural, =0 {No one attending yet} =1 {1 person attending} other {# people attending}}"
    }
  },
  "Rsvp": {
    "status": {
      "yes": "Going",
      "no": "Not going",
      "maybe": "Maybe"
    }
  },
  "ItemCategory": {
    "drinks": "Drinks",
    "mains": "Mains",
    "sides": "Sides",
    "desserts": "Desserts",
    "other": "Other"
  },
  "Errors": {
    "notFound": "Page not found",
    "unauthorized": "You must be signed in to view this page",
    "eventNotFound": "Event not found",
    "generic": "Something went wrong. Please try again."
  },
  "Metadata": {
    "home": {
      "title": "Event Coordinator - Simple Event Planning",
      "description": "Create and coordinate events with ease. Share with guests, track RSVPs, and organize who brings what."
    },
    "dashboard": {
      "title": "Dashboard | Event Coordinator"
    },
    "newEvent": {
      "title": "Create Event | Event Coordinator"
    }
  }
}
```

```json
// messages/nb.json
{
  "Common": {
    "appName": "Arrangementskoordinator",
    "loading": "Laster...",
    "error": "Noe gikk galt",
    "save": "Lagre",
    "cancel": "Avbryt",
    "delete": "Slett",
    "edit": "Rediger",
    "back": "Tilbake",
    "copyLink": "Kopier lenke",
    "linkCopied": "Lenke kopiert!"
  },
  "Navigation": {
    "dashboard": "Oversikt",
    "newEvent": "Nytt arrangement",
    "signIn": "Logg inn",
    "signOut": "Logg ut"
  },
  "Landing": {
    "hero": {
      "title": "Enkel koordinering av arrangementer",
      "subtitle": "Opprett arrangementer, del med gjester, koordiner hvem som tar med hva — uten kaos i gruppechatten.",
      "cta": "Kom i gang"
    }
  },
  "Dashboard": {
    "title": "Dine arrangementer",
    "empty": {
      "title": "Ingen arrangementer ennå",
      "description": "Opprett ditt første arrangement for å komme i gang.",
      "cta": "Opprett arrangement"
    },
    "eventCard": {
      "guests": "{count, plural, =0 {Ingen gjester} =1 {1 gjest} other {# gjester}}",
      "items": "{count, plural, =0 {Ingen ting} =1 {1 ting} other {# ting}}"
    }
  },
  "Event": {
    "create": {
      "title": "Opprett arrangement",
      "success": "Arrangement opprettet"
    },
    "edit": {
      "title": "Rediger arrangement",
      "success": "Arrangement oppdatert"
    },
    "form": {
      "title": "Arrangementsnavn",
      "titlePlaceholder": "f.eks. Tapaskveld hos Ole",
      "description": "Beskrivelse",
      "descriptionPlaceholder": "Hva er anledningen?",
      "dateTime": "Dato og tid",
      "location": "Sted",
      "locationPlaceholder": "f.eks. Storgata 1"
    },
    "share": {
      "title": "Del dette arrangementet",
      "description": "Send denne lenken til gjestene dine"
    },
    "items": {
      "title": "Ting å ta med",
      "add": "Legg til",
      "empty": "Ingen ting lagt til ennå",
      "name": "Navn",
      "namePlaceholder": "f.eks. Chips",
      "category": "Kategori",
      "quantity": "Antall trengs",
      "claimed": "{claimed} av {total} reservert",
      "remaining": "{count} gjenstår"
    },
    "delete": {
      "title": "Slett arrangement",
      "confirm": "Er du sikker på at du vil slette dette arrangementet? Denne handlingen kan ikke angres.",
      "success": "Arrangement slettet"
    }
  },
  "Guest": {
    "event": {
      "hostedBy": "Arrangert av {name}"
    },
    "rsvp": {
      "title": "Svar på invitasjon",
      "yourName": "Ditt navn",
      "namePlaceholder": "Skriv inn navnet ditt",
      "status": "Kommer du?",
      "yes": "Ja, jeg kommer!",
      "no": "Beklager, kan ikke komme",
      "maybe": "Kanskje",
      "guestCount": "Hvor mange personer (inkludert deg)?",
      "submit": "Send svar",
      "update": "Oppdater svar",
      "success": "Svar sendt!"
    },
    "claim": {
      "title": "Reserver",
      "yourName": "Ditt navn",
      "quantity": "Hvor mange tar du med?",
      "submit": "Reserver",
      "success": "Reservert!",
      "unclaim": "Fjern reservasjon"
    },
    "guestList": {
      "title": "Gjesteliste",
      "empty": "Ingen svar ennå",
      "totalAttending": "{count, plural, =0 {Ingen kommer ennå} =1 {1 person kommer} other {# personer kommer}}"
    }
  },
  "Rsvp": {
    "status": {
      "yes": "Kommer",
      "no": "Kommer ikke",
      "maybe": "Kanskje"
    }
  },
  "ItemCategory": {
    "drinks": "Drikke",
    "mains": "Hovedretter",
    "sides": "Tilbehør",
    "desserts": "Desserter",
    "other": "Annet"
  },
  "Errors": {
    "notFound": "Siden ble ikke funnet",
    "unauthorized": "Du må være logget inn for å se denne siden",
    "eventNotFound": "Arrangement ikke funnet",
    "generic": "Noe gikk galt. Vennligst prøv igjen."
  },
  "Metadata": {
    "home": {
      "title": "Arrangementskoordinator - Enkel planlegging",
      "description": "Opprett og koordiner arrangementer enkelt. Del med gjester, følg med på svar, og organiser hvem som tar med hva."
    },
    "dashboard": {
      "title": "Oversikt | Arrangementskoordinator"
    },
    "newEvent": {
      "title": "Opprett arrangement | Arrangementskoordinator"
    }
  }
}
```

---

### Step 8: TypeScript Augmentation

Enable type-safe translations:

```typescript
// src/global.d.ts
import en from '../messages/en.json';

type Messages = typeof en;

declare module 'next-intl' {
  interface AppConfig {
    Messages: Messages;
  }
}
```

---

## Usage Examples

### Server Components

```typescript
// src/app/[locale]/dashboard/page.tsx
import { useTranslations } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { use } from 'react';

type Props = {
  params: Promise<{ locale: string }>;
};

export default function DashboardPage({ params }: Props) {
  const { locale } = use(params);
  setRequestLocale(locale);

  const t = useTranslations('Dashboard');

  return (
    <div>
      <h1>{t('title')}</h1>
      {/* Pluralization example */}
      <p>{t('eventCard.guests', { count: 5 })}</p>
    </div>
  );
}
```

### Client Components

```typescript
// src/components/guest/rsvp-form.tsx
'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

export function RsvpForm() {
  const t = useTranslations('Guest.rsvp');
  const [status, setStatus] = useState<string>('');

  return (
    <form>
      <h2>{t('title')}</h2>
      <label>{t('yourName')}</label>
      <input placeholder={t('namePlaceholder')} />
      
      <label>{t('status')}</label>
      <select value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="YES">{t('yes')}</option>
        <option value="NO">{t('no')}</option>
        <option value="MAYBE">{t('maybe')}</option>
      </select>
      
      <button type="submit">{t('submit')}</button>
    </form>
  );
}
```

### With Parameters and Pluralization

```typescript
// ICU message format examples
const t = useTranslations('Guest.guestList');

// Pluralization (defined in JSON as ICU syntax)
t('totalAttending', { count: 0 });  // "No one attending yet"
t('totalAttending', { count: 1 });  // "1 person attending"
t('totalAttending', { count: 5 });  // "5 people attending"

// With named parameters
const t2 = useTranslations('Guest.event');
t2('hostedBy', { name: 'John' });   // "Hosted by John"
```

### Date and Number Formatting

```typescript
import { useFormatter } from 'next-intl';

function EventDate({ date }: { date: Date }) {
  const format = useFormatter();
  
  return (
    <time dateTime={date.toISOString()}>
      {format.dateTime(date, 'long')}
    </time>
  );
}

function GuestCount({ count }: { count: number }) {
  const format = useFormatter();
  
  return <span>{format.number(count, 'compact')}</span>;
}
```

### Navigation with Locale

```typescript
// Always use the navigation helpers from @/i18n/navigation
import { Link, useRouter, redirect } from '@/i18n/navigation';

// In components
function Nav() {
  return (
    <nav>
      <Link href="/dashboard">Dashboard</Link>
      <Link href="/events/new">New Event</Link>
    </nav>
  );
}

// Programmatic navigation (Client Component)
function EventForm() {
  const router = useRouter();
  
  const handleSuccess = () => {
    router.push('/dashboard');
  };
}

// Server-side redirect
async function createEvent() {
  // ... create event
  redirect('/dashboard');
}
```

### Metadata with Translations

```typescript
// src/app/[locale]/page.tsx
import { getTranslations, setRequestLocale } from 'next-intl/server';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata.home' });

  return {
    title: t('title'),
    description: t('description')
  };
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  // ...
}
```

---

## Language Switcher Component

```typescript
// src/components/shared/language-switcher.tsx
'use client';

import { useLocale } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';

const localeNames: Record<string, string> = {
  en: 'English',
  nb: 'Norsk'
};

export function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const handleChange = (newLocale: string) => {
    router.replace(pathname, { locale: newLocale });
  };

  return (
    <select
      value={locale}
      onChange={(e) => handleChange(e.target.value)}
      aria-label="Select language"
    >
      {routing.locales.map((loc) => (
        <option key={loc} value={loc}>
          {localeNames[loc]}
        </option>
      ))}
    </select>
  );
}
```

---

## Static Rendering Setup

For optimal performance with static rendering, ensure every page calls `setRequestLocale`:

```typescript
// Every page.tsx under [locale]
import { setRequestLocale } from 'next-intl/server';
import { use } from 'react';

export default function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = use(params);
  setRequestLocale(locale); // Must be called before any next-intl hooks
  
  // ... rest of component
}
```

And add `generateStaticParams` to layouts/pages:

```typescript
import { routing } from '@/i18n/routing';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}
```

---

## Clerk Integration

When using Clerk with i18n, ensure the auth pages work correctly:

```typescript
// src/app/[locale]/(auth)/sign-in/[[...sign-in]]/page.tsx
import { SignIn } from '@clerk/nextjs';
import { setRequestLocale } from 'next-intl/server';
import { use } from 'react';

export default function SignInPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = use(params);
  setRequestLocale(locale);

  return <SignIn />;
}
```

Update Clerk environment variables to use locale prefix:

```env
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
```

---

## API Routes

API routes remain outside the `[locale]` segment and don't need translation. If you need the locale in an API route:

```typescript
// src/app/api/events/route.ts
import { headers } from 'next/headers';

export async function GET() {
  const headersList = await headers();
  const locale = headersList.get('x-next-intl-locale') || 'en';
  
  // Use locale if needed for response formatting
}
```

---

## Adding New Languages

1. Add locale to `src/i18n/routing.ts`:
   ```typescript
   export const locales = ['en', 'nb', 'sv'] as const; // Added Swedish
   ```

2. Create translation file `messages/sv.json`

3. Add locale name to `LanguageSwitcher`:
   ```typescript
   const localeNames = {
     en: 'English',
     nb: 'Norsk',
     sv: 'Svenska'
   };
   ```

4. Run `pnpm build` to verify all translations exist

---

## Best Practices

### 1. Organize Messages by Feature
```json
{
  "Dashboard": { ... },
  "Event": { ... },
  "Guest": { ... }
}
```

### 2. Use Namespaced Translations
```typescript
// Prefer specific namespaces
const t = useTranslations('Event.form');
t('title'); // More maintainable than t('Event.form.title')
```

### 3. Keep Keys Semantic
```json
// Good
{ "submitButton": "Save Changes" }

// Avoid
{ "button1": "Save Changes" }
```

### 4. Use ICU Syntax for Complex Text
```json
{
  "items": "{count, plural, =0 {No items} =1 {1 item} other {# items}}"
}
```

### 5. Extract Common Strings
```json
{
  "Common": {
    "save": "Save",
    "cancel": "Cancel"
  }
}
```

### 6. Always Provide Context in Keys
```json
{
  "Guest": {
    "rsvp": {
      "yes": "Yes, I'll be there!"
    }
  },
  "Rsvp": {
    "status": {
      "yes": "Going"
    }
  }
}
```

---

## Validation & Testing

### Validate Message Files

Create a script to check for missing keys:

```typescript
// scripts/validate-messages.ts
import en from '../messages/en.json';
import nb from '../messages/nb.json';

function getKeys(obj: object, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof value === 'object' && value !== null
      ? getKeys(value, path)
      : [path];
  });
}

const enKeys = new Set(getKeys(en));
const nbKeys = new Set(getKeys(nb));

const missingInNb = [...enKeys].filter((k) => !nbKeys.has(k));
const extraInNb = [...nbKeys].filter((k) => !enKeys.has(k));

if (missingInNb.length) {
  console.error('Missing in nb.json:', missingInNb);
}
if (extraInNb.length) {
  console.warn('Extra keys in nb.json:', extraInNb);
}
```

Add to `package.json`:
```json
{
  "scripts": {
    "i18n:validate": "tsx scripts/validate-messages.ts"
  }
}
```

---

## Resources

- [next-intl Documentation](https://next-intl.dev/docs/getting-started/app-router)
- [next-intl App Router Example](https://github.com/amannn/next-intl/tree/main/examples/example-app-router)
- [ICU Message Format](https://unicode-org.github.io/icu/userguide/format_parse/messages/)
- [Next.js i18n Guide](https://nextjs.org/docs/app/guides/internationalization)
