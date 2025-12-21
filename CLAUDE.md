# CLAUDE.md – Project Context for Claude Code

## Project Overview

This is an **Event Coordinator** web application built with Next.js. It allows hosts to create events (like dinner parties or potlucks) and share them with guests via a public link. Guests can RSVP and claim items to bring without needing to log in.

**Read `plan.md` for the full implementation plan, database schema, and detailed specifications.**

---

## Tech Stack

- **Framework**: Next.js 16+ with App Router
- **Language**: TypeScript (strict mode)
- **Auth**: Clerk (hosts only, guests are unauthenticated)
- **Database**: PostgreSQL with Prisma ORM
- **Styling**: Tailwind CSS + shadcn/ui components
- **Validation**: Zod

---

## Commands

```bash
# Development
npm run dev           # Start dev server (localhost:3000)

# Database
npx prisma migrate dev    # Run migrations
npx prisma generate       # Generate Prisma client
npx prisma studio         # Open Prisma Studio GUI

# Build
npm run build         # Production build
npm run start         # Start production server

# Linting
npm run lint          # Run ESLint
```

---

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/             # Clerk auth pages (sign-in, sign-up)
│   ├── (dashboard)/        # Protected routes (requires Clerk auth)
│   ├── e/[publicId]/       # Public guest view (no auth)
│   └── api/                # API routes
├── components/             # React components
│   └── ui/                 # shadcn/ui components
├── lib/                    # Utilities and shared code
│   ├── db.ts               # Prisma client singleton
│   ├── utils.ts            # Helper functions
│   └── validations/        # Zod schemas
├── types/                  # TypeScript type definitions
└── middleware.ts           # Clerk auth middleware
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
- Utilities: `kebab-case.ts` (e.g., `format-date.ts`)
- Types: `kebab-case.ts` or colocate with related code

### Components

- Use functional components with TypeScript interfaces for props
- Colocate component-specific types in the same file
- Use shadcn/ui components from `@/components/ui/`
- Keep components focused and single-purpose

```tsx
// Example component structure
interface EventCardProps {
  event: Event;
  onDelete?: (id: string) => void;
}

export function EventCard({ event, onDelete }: EventCardProps) {
  // ...
}
```

### API Routes

- Always validate input with Zod schemas
- Return consistent response shapes
- Use appropriate HTTP status codes
- Check auth with Clerk's `auth()` helper for protected routes

```tsx
// Example API route structure
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createEventSchema } from "@/lib/validations/event";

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

### Forms

- Use controlled components with React state
- Validate with Zod schemas (same as API)
- Show inline validation errors
- Disable submit button while loading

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

## Common Patterns

### Fetching Data in Server Components

```tsx
// app/(dashboard)/dashboard/page.tsx
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const events = await db.event.findMany({
    where: { hostId: userId },
    orderBy: { dateTime: "asc" },
  });

  return <EventList events={events} />;
}
```

### Client-Side Form Submission

```tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function CreateEventForm() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function onSubmit(data: FormData) {
    setLoading(true);
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create event");
      const event = await res.json();
      router.push(`/events/${event.id}`);
    } catch (error) {
      // Handle error
    } finally {
      setLoading(false);
    }
  }

  // ...
}
```

### Protected API Route Pattern

```tsx
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const event = await db.event.findUnique({
    where: { id: params.id },
  });

  if (!event || event.hostId !== userId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(event);
}
```

---

## Testing Checklist

When implementing features, verify:

- [ ] TypeScript compiles with no errors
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
- [Clerk Next.js Quickstart](https://clerk.com/docs/quickstarts/nextjs)
- [Prisma with Next.js](https://www.prisma.io/docs/guides/nextjs)
- [shadcn/ui Components](https://ui.shadcn.com/docs/components)
- [Zod Documentation](https://zod.dev/)
