# CLAUDE.md – Project Context for Claude Code

## Project Overview

This is an **Event Coordinator** web application built with Next.js. It allows hosts to create events (like dinner parties or potlucks) and share them with guests via a public link. Guests can RSVP and claim items to bring without needing to log in.

**Read `docs/plan.md` for the full implementation plan, database schema, and detailed specifications.**

**Read `docs/DESIGN_SYSTEM.md` for colors, typography, spacing, and component patterns.**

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
```

---

## Project Structure

```
src/
├── app/                    # Next.js App Router (SERVER by default)
│   ├── (auth)/             # Clerk auth pages (sign-in, sign-up)
│   ├── (dashboard)/        # Protected routes (requires Clerk auth)
│   ├── e/[publicId]/       # Public guest view (no auth)
│   ├── api/                # Route handlers
│   ├── layout.tsx          # Root layout (SERVER COMPONENT)
│   └── page.tsx            # Landing page (SERVER COMPONENT)
├── components/             # React components
│   ├── ui/                 # shadcn/ui components
│   └── [feature]/          # Feature-specific client components
├── lib/                    # Utilities and shared code
│   ├── db.ts               # Prisma client singleton
│   ├── utils.ts            # Helper functions
│   └── validations/        # Zod schemas
├── types/                  # TypeScript type definitions
└── middleware.ts           # Clerk auth middleware
```

---

## Next.js 2025 Architecture Rules

### 1. Server Components by Default

- All `app/**/page.tsx` and `app/**/layout.tsx` files are **Server Components**
- **NEVER** add `"use client"` to page.tsx or layout.tsx files
- **NEVER** use `useState`, `useEffect`, or browser APIs in pages/layouts
- Fetch data directly in server components using `async/await`

```tsx
// app/(dashboard)/dashboard/page.tsx - SERVER COMPONENT
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { EventList } from "@/components/dashboard/event-list";

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  // Fetch data on the server - no useEffect needed!
  const events = await db.event.findMany({
    where: { hostId: userId },
    orderBy: { dateTime: "asc" },
  });

  // Pass data to client components as props
  return <EventList events={events} />;
}
```

### 2. Client Components in Separate Files

Any component that uses React hooks, browser APIs, or handles interactive UI **must** be in a separate file with `"use client"` at the top.

```tsx
// components/dashboard/event-list.tsx - CLIENT COMPONENT
"use client";

import { useState } from "react";
import { EventCard } from "./event-card";
import type { Event } from "@prisma/client";

interface EventListProps {
  events: Event[];
}

export function EventList({ events }: EventListProps) {
  const [filter, setFilter] = useState<string>("");
  // Client-side interactivity here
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
// app/page.tsx
export const dynamic = "force-static";

// Event list that changes often - SSR (default)
// app/(dashboard)/dashboard/page.tsx
// No config needed, SSR is default for dynamic data

// Public event page - ISR (revalidate every 60s)
// app/e/[publicId]/page.tsx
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

**Caching control:**
```tsx
// Force dynamic (no cache)
export const dynamic = "force-dynamic";

// Or per-fetch:
const data = await fetch(url, { cache: "no-store" });

// Revalidate on interval
export const revalidate = 60; // seconds
```

### 5. State Management Guidelines

- **Local UI state**: Use `useState`, `useReducer` in client components
- **Form state**: Use controlled components or React Hook Form
- **Server state**: Fetch on server, pass as props - avoid client-side fetching for initial data
- **Cross-component state**: Only add Zustand/Jotai when truly needed

```tsx
// Prefer: Server fetches, client receives props
// page.tsx (server)
const events = await db.event.findMany();
return <EventList events={events} />;

// Avoid: Client fetches on mount
// component.tsx (client) - only for real-time updates
useEffect(() => {
  fetch("/api/events").then(/* ... */);
}, []);
```

### 6. Performance Best Practices

- Keep as much logic as possible in server components
- Use `next/image` for all images with lazy loading
- Use dynamic imports for heavy client components:

```tsx
import dynamic from "next/dynamic";

const HeavyComponent = dynamic(
  () => import("@/components/heavy-component"),
  { loading: () => <Skeleton /> }
);
```

- Avoid premature `useMemo`/`useCallback` - only optimize when needed
- Use `loading.tsx` and `error.tsx` for suspense boundaries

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

### Component Structure

```tsx
// Server Component (no directive needed)
interface EventDetailProps {
  eventId: string;
}

export async function EventDetail({ eventId }: EventDetailProps) {
  const event = await db.event.findUnique({ where: { id: eventId } });
  return <div>{event?.title}</div>;
}
```

```tsx
// Client Component (requires "use client")
"use client";

import { useState } from "react";

interface EventFormProps {
  onSubmit: (data: EventData) => Promise<void>;
}

export function EventForm({ onSubmit }: EventFormProps) {
  const [loading, setLoading] = useState(false);
  // Interactive logic...
}
```

### API Routes

- Always validate input with Zod schemas
- Return consistent response shapes
- Use appropriate HTTP status codes
- Check auth with Clerk's `auth()` helper for protected routes

```tsx
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createEventSchema } from "@/lib/validations/event";
import { z } from "zod";

export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validated = createEventSchema.parse(body);

    const event = await db.event.create({
      data: { ...validated, hostId: userId },
    });

    return NextResponse.json(event, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
```

### Database (Prisma)

- Use the singleton client from `@/lib/db`
- Always include `onDelete: Cascade` for child relations
- Use transactions for multi-step operations

```tsx
// lib/db.ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const db = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
```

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

### Item Claiming Logic

```typescript
// Calculate remaining quantity
const totalClaimed = item.claims.reduce((sum, c) => sum + c.quantity, 0);
const remaining = item.quantityNeeded - totalClaimed;

// Validate new claim
if (claimQuantity > remaining) {
  throw new Error("Cannot claim more than remaining");
}
```

### RSVP Upsert

- Use Prisma's `upsert` with `@@unique([eventId, guestName])`
- Guests can update their RSVP by submitting again with the same name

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
- [ ] Protected routes redirect unauthenticated users
- [ ] Public routes work without auth
- [ ] Form validation shows errors correctly
- [ ] API returns appropriate status codes
- [ ] Database operations use transactions where needed
- [ ] UI is responsive on mobile
- [ ] Loading states are shown during async operations
- [ ] Error states are handled gracefully

---

## Helpful Resources

- [Next.js App Router Docs](https://nextjs.org/docs/app)
- [React Server Components](https://nextjs.org/docs/app/building-your-application/rendering/server-components)
- [Clerk Next.js Quickstart](https://clerk.com/docs/quickstarts/nextjs)
- [Prisma with Next.js](https://www.prisma.io/docs/guides/nextjs)
- [shadcn/ui Components](https://ui.shadcn.com/docs/components)
- [Zod Documentation](https://zod.dev/)
