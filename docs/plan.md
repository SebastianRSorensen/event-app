# Event Coordinator App – Implementation Plan

## Overview

A web application for coordinating events (dinner parties, potlucks, gatherings) where hosts can create events and share them with guests via a public link. Solves the problem of scattered information in group chats and coordinates "who brings what" for potluck-style events.

---

## Tech Stack

| Layer       | Technology                     |
| ----------- | ------------------------------ |
| Framework   | Next.js 15+ (App Router)       |
| Language    | TypeScript                     |
| Auth        | Clerk                          |
| Database    | PostgreSQL                     |
| ORM         | Prisma                         |
| Styling     | Tailwind CSS                   |
| Components  | shadcn/ui                      |
| Validation  | Zod                            |
| Hosting     | Vercel (recommended)           |

---

## Core Concepts

### User Roles

1. **Host** (authenticated via Clerk)
   - Creates and manages events
   - Adds items for guests to claim
   - Views all RSVPs and claims

2. **Guest** (no authentication required for MVP)
   - Accesses event via public UUID link
   - RSVPs with name and status
   - Claims items to bring

### Event Access

- Events are accessed via public UUID: `/e/[publicId]`
- Anyone with the link can view and interact
- Future: `requireAuth` flag for login-required events

### Item Claiming Logic

- Items have a `quantityNeeded` (e.g., "Chips" × 3)
- Multiple guests can claim the same item
- Each guest specifies how many they'll bring
- UI shows remaining quantity (quantityNeeded - totalClaimed)
- Cannot claim more than remaining

---

## Database Schema (Prisma)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Event {
  id          String   @id @default(cuid())
  publicId    String   @unique @default(uuid()) // Shareable UUID
  title       String
  description String?
  dateTime    DateTime
  location    String?
  hostId      String   // Clerk user ID
  requireAuth Boolean  @default(false) // Future use
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  items  Item[]
  rsvps  Rsvp[]
}

model Item {
  id             String   @id @default(cuid())
  eventId        String
  name           String
  category       String?  // "Drinks", "Mains", "Sides", "Desserts", etc.
  quantityNeeded Int      @default(1)
  createdAt      DateTime @default(now())

  event  Event       @relation(fields: [eventId], references: [id], onDelete: Cascade)
  claims ItemClaim[]
}

model ItemClaim {
  id        String   @id @default(cuid())
  itemId    String
  guestName String
  quantity  Int      @default(1)
  createdAt DateTime @default(now())

  item Item @relation(fields: [itemId], references: [id], onDelete: Cascade)
}

model Rsvp {
  id         String     @id @default(cuid())
  eventId    String
  guestName  String
  status     RsvpStatus
  guestCount Int        @default(1) // "I'm bringing +2"
  createdAt  DateTime   @default(now())
  updatedAt  DateTime   @updatedAt

  event Event @relation(fields: [eventId], references: [id], onDelete: Cascade)

  @@unique([eventId, guestName]) // One RSVP per name per event
}

enum RsvpStatus {
  YES
  NO
  MAYBE
}
```

---

## Project Structure (Next.js 2025 Architecture)

```
src/
├── app/                                    # Next.js App Router (SERVER by default)
│   ├── (auth)/
│   │   ├── sign-in/[[...sign-in]]/
│   │   │   └── page.tsx                    # SERVER - Clerk sign-in
│   │   └── sign-up/[[...sign-up]]/
│   │       └── page.tsx                    # SERVER - Clerk sign-up
│   │
│   ├── (dashboard)/
│   │   ├── layout.tsx                      # SERVER - Auth-protected layout
│   │   ├── dashboard/
│   │   │   ├── page.tsx                    # SERVER - List host's events (SSR)
│   │   │   └── loading.tsx                 # Loading skeleton
│   │   └── events/
│   │       ├── new/
│   │       │   └── page.tsx                # SERVER - Create event (SSR)
│   │       └── [id]/
│   │           ├── page.tsx                # SERVER - Host view event (SSR)
│   │           ├── loading.tsx             # Loading skeleton
│   │           └── edit/
│   │               └── page.tsx            # SERVER - Edit event (SSR)
│   │
│   ├── e/[publicId]/                       # Public guest view
│   │   ├── page.tsx                        # SERVER - Guest event view (ISR)
│   │   └── loading.tsx                     # Loading skeleton
│   │
│   ├── api/
│   │   ├── events/
│   │   │   ├── route.ts                    # POST: create, GET: list (protected)
│   │   │   └── [id]/
│   │   │       ├── route.ts                # GET, PUT, DELETE event
│   │   │       └── items/
│   │   │           ├── route.ts            # POST: add item
│   │   │           └── [itemId]/
│   │   │               └── route.ts        # DELETE: remove item
│   │   │
│   │   └── public/
│   │       └── [publicId]/
│   │           ├── route.ts                # GET: event details (public)
│   │           ├── rsvp/
│   │           │   └── route.ts            # POST: create/update RSVP
│   │           └── claim/
│   │               └── route.ts            # POST: claim, DELETE: unclaim
│   │
│   ├── layout.tsx                          # SERVER - Root layout with ClerkProvider
│   ├── page.tsx                            # SERVER - Landing page (SSG)
│   ├── loading.tsx                         # Root loading state
│   └── error.tsx                           # Root error boundary
│
├── components/
│   ├── ui/                                 # shadcn components (mostly server-compatible)
│   │
│   ├── dashboard/                          # Dashboard feature components
│   │   ├── event-list.tsx                  # CLIENT - Interactive event list
│   │   ├── event-card.tsx                  # SERVER - Event preview card
│   │   └── create-event-button.tsx         # CLIENT - Modal trigger
│   │
│   ├── event/                              # Event management components
│   │   ├── event-form.tsx                  # CLIENT - Create/edit form
│   │   ├── event-detail.tsx                # SERVER - Event info display
│   │   ├── item-list.tsx                   # SERVER - Items display
│   │   ├── add-item-form.tsx               # CLIENT - Add item form
│   │   └── copy-link-button.tsx            # CLIENT - Copy to clipboard
│   │
│   ├── guest/                              # Guest view components
│   │   ├── event-view.tsx                  # SERVER - Guest event layout
│   │   ├── rsvp-form.tsx                   # CLIENT - RSVP form
│   │   ├── item-list-guest.tsx             # SERVER - Items with claim status
│   │   ├── claim-item-dialog.tsx           # CLIENT - Claim modal
│   │   └── guest-list.tsx                  # SERVER - RSVP list display
│   │
│   └── shared/                             # Shared components
│       ├── header.tsx                      # SERVER - Navigation header
│       ├── footer.tsx                      # SERVER - Footer
│       └── empty-state.tsx                 # SERVER - Empty state display
│
├── lib/
│   ├── db.ts                               # Prisma client singleton
│   ├── utils.ts                            # cn() helper and utilities
│   └── validations/
│       ├── event.ts                        # Zod schemas for event
│       ├── item.ts                         # Zod schemas for item
│       └── rsvp.ts                         # Zod schemas for RSVP
│
├── middleware.ts                           # Clerk auth middleware
│
└── types/
    └── index.ts                            # Shared TypeScript types
```

### Component Type Designations

| Type | Location | Directive | Use For |
|------|----------|-----------|---------|
| **Server** | `app/**/*.tsx` pages/layouts | None | Data fetching, auth checks, static UI |
| **Server** | `components/**/*.tsx` | None | Display-only, data-driven UI |
| **Client** | `components/**/*.tsx` | `"use client"` | Hooks, events, browser APIs, forms |

---

## Rendering Strategy by Route

| Route | Strategy | Config | Rationale |
|-------|----------|--------|-----------|
| `/` (landing) | SSG | `dynamic = "force-static"` | Static marketing content |
| `/sign-in`, `/sign-up` | SSR | Default | Clerk handles auth flow |
| `/dashboard` | SSR | Default | Personalized, auth-required |
| `/events/new` | SSR | Default | Auth-required form |
| `/events/[id]` | SSR | Default | Host-only, fresh data needed |
| `/events/[id]/edit` | SSR | Default | Auth-required form |
| `/e/[publicId]` | ISR | `revalidate = 60` | Public, semi-static, SEO |

---

## Implementation Phases

### Phase 1: Project Setup

1. Initialize Next.js project with TypeScript and App Router
   ```bash
   pnpm create next-app@latest event-coordinator --typescript --tailwind --eslint --app --src-dir
   ```

2. Install dependencies
   ```bash
   pnpm add @clerk/nextjs prisma @prisma/client zod
   pnpm add -D @types/node
   pnpm dlx shadcn@latest init
   ```

3. Initialize Prisma
   ```bash
   pnpm prisma init
   ```

4. Configure environment variables (.env.local)
   ```
   DATABASE_URL="postgresql://..."
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_..."
   CLERK_SECRET_KEY="sk_..."
   NEXT_PUBLIC_CLERK_SIGN_IN_URL="/sign-in"
   NEXT_PUBLIC_CLERK_SIGN_UP_URL="/sign-up"
   NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL="/dashboard"
   NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL="/dashboard"
   ```

5. Set up Clerk provider in root layout (SERVER component)

6. Create Prisma schema and run migration
   ```bash
   pnpm prisma migrate dev --name init
   pnpm prisma generate
   ```

7. Create Prisma client singleton (lib/db.ts)

8. Set up middleware.ts for Clerk protected routes

9. Install shadcn components
   ```bash
   pnpm dlx shadcn@latest add button card input label textarea select dialog badge skeleton toast
   ```

10. Set up design system CSS variables
    - Update `src/app/globals.css` with custom CSS variables from `docs/DESIGN_SYSTEM.md`
    - Add semantic colors for RSVP status (`--status-confirmed`, `--status-declined`, `--status-tentative`)
    - Add semantic colors for item claiming (`--claim-available`, `--claim-partial`, `--claim-complete`)
    - Configure both light and dark mode variables
    - Verify color contrast meets WCAG AA standards

---

### Phase 2: Host Authentication & Dashboard

1. Create Clerk auth pages (SERVER components)
   - `(auth)/sign-in/[[...sign-in]]/page.tsx`
   - `(auth)/sign-up/[[...sign-up]]/page.tsx`

2. Create protected dashboard layout (SERVER component)
   - `(dashboard)/layout.tsx` with Clerk's auth check
   - Include navigation header with user button

3. Create dashboard page (SERVER component)
   - Fetch events server-side with Prisma
   - Pass data to client component for interactivity
   - Show event cards with title, date, RSVP count
   - "Create Event" button
   - Empty state for no events
   - Add `loading.tsx` for suspense

4. API: GET /api/events
   - Return events for authenticated user

**Architecture Notes:**
- `page.tsx` fetches data on server, renders `<EventList events={events} />`
- `EventList` is a CLIENT component with filtering/sorting state
- `EventCard` can be SERVER component (display only) or CLIENT if it needs onClick handlers

---

### Phase 3: Event CRUD (Host)

1. Create event form component (CLIENT component)
   - Fields: title, description, dateTime, location
   - Zod validation
   - Submit handler with loading state
   - Place in `components/event/event-form.tsx` with `"use client"`

2. Create event page (SERVER component)
   - `(dashboard)/events/new/page.tsx`
   - Import and render the client event form
   - Redirect to event detail on success

3. API: POST /api/events
   - Validate input with Zod
   - Create event with Clerk userId as hostId
   - Return created event

4. Event detail page (SERVER component - host view)
   - `(dashboard)/events/[id]/page.tsx`
   - Fetch event data on server
   - Show all event info
   - Render `<CopyLinkButton />` (CLIENT) for shareable link
   - Render `<AddItemForm />` (CLIENT) for adding items
   - Render `<ItemList />` (SERVER) with items and claims
   - Add `loading.tsx` for suspense

5. Edit event page (SERVER component)
   - `(dashboard)/events/[id]/edit/page.tsx`
   - Fetch event data on server
   - Pass to `<EventForm defaultValues={event} />` (CLIENT)

6. API: GET/PUT/DELETE /api/events/[id]
   - Verify ownership (hostId === current user)
   - Handle each method appropriately

7. Add item functionality
   - `<AddItemForm />` CLIENT component (name, category, quantity)
   - API: POST /api/events/[id]/items
   - API: DELETE /api/events/[id]/items/[itemId]

---

### Phase 4: Public Guest View

1. Guest event page (SERVER component with ISR)
   - `e/[publicId]/page.tsx`
   - Add `export const revalidate = 60` for ISR
   - Fetch event by publicId (not id)
   - Display event info prominently
   - Show date/time formatted nicely
   - Show location (link to Google Maps if possible)
   - Add `loading.tsx` for suspense

2. API: GET /api/public/[publicId]
   - Return event with items, claims, and RSVPs
   - No auth required
   - Calculate remaining quantity for each item

3. RSVP form component (CLIENT component)
   - `components/guest/rsvp-form.tsx` with `"use client"`
   - Name input
   - Status select (Yes / No / Maybe)
   - Guest count input (how many people total)
   - Submit creates or updates RSVP (upsert by name)

4. API: POST /api/public/[publicId]/rsvp
   - Upsert RSVP by eventId + guestName
   - Return updated RSVP

5. Item list component (SERVER component - guest view)
   - `components/guest/item-list-guest.tsx`
   - Show each item with category badge
   - Display: needed, claimed, remaining
   - List who claimed what
   - Render `<ClaimItemDialog />` (CLIENT) for claiming

6. Claim item dialog (CLIENT component)
   - `components/guest/claim-item-dialog.tsx` with `"use client"`
   - Name input
   - Quantity input (max: remaining)
   - Submit claim

7. API: POST /api/public/[publicId]/claim
   - Create ItemClaim
   - Validate quantity doesn't exceed remaining

8. API: DELETE /api/public/[publicId]/claim
   - Remove claim by id
   - Allow guests to unclaim (by matching guestName)

9. Guest list component (SERVER component)
   - `components/guest/guest-list.tsx`
   - Show all RSVPs with status badges
   - Show total guest count (sum of guestCount where status=YES)

---

### Phase 5: Polish & UX

1. Loading states
   - Add `loading.tsx` to each route segment
   - Skeleton loaders matching content layout
   - Loading spinners for form submissions (in CLIENT components)

2. Error handling
   - Add `error.tsx` to route segments (CLIENT component by requirement)
   - Toast notifications for errors (in CLIENT components)
   - Form validation errors inline
   - 404 page for invalid event links

3. Empty states
   - No events on dashboard
   - No items on event
   - No RSVPs yet
   - Use SERVER component `<EmptyState />`

4. Mobile responsiveness
   - Test all pages on mobile
   - Responsive navigation
   - Touch-friendly buttons

5. Copy link button (CLIENT component)
   - Uses clipboard API (browser-only)
   - Copy `{baseUrl}/e/{publicId}` to clipboard
   - Show success toast

6. Date/time formatting
   - Format server-side in SERVER components
   - Consider showing "in X days" relative time

7. Landing page (SERVER component - SSG)
   - Brief explanation of the app
   - "Get Started" → sign up
   - Maybe show a demo event screenshot
   - Add `export const dynamic = "force-static"`

---

## API Endpoints Summary

### Protected (require Clerk auth)

| Method | Endpoint                         | Description            |
| ------ | -------------------------------- | ---------------------- |
| GET    | /api/events                      | List host's events     |
| POST   | /api/events                      | Create event           |
| GET    | /api/events/[id]                 | Get event (host)       |
| PUT    | /api/events/[id]                 | Update event           |
| DELETE | /api/events/[id]                 | Delete event           |
| POST   | /api/events/[id]/items           | Add item               |
| DELETE | /api/events/[id]/items/[itemId]  | Remove item            |

### Public (no auth)

| Method | Endpoint                          | Description          |
| ------ | --------------------------------- | -------------------- |
| GET    | /api/public/[publicId]            | Get event (guest)    |
| POST   | /api/public/[publicId]/rsvp       | Create/update RSVP   |
| POST   | /api/public/[publicId]/claim      | Claim item           |
| DELETE | /api/public/[publicId]/claim      | Unclaim item         |

---

## Zod Validation Schemas

```typescript
// lib/validations/event.ts
import { z } from "zod";

export const createEventSchema = z.object({
  title: z.string().min(1, "Title is required").max(100),
  description: z.string().max(1000).optional(),
  dateTime: z.string().datetime(),
  location: z.string().max(200).optional(),
});

export const updateEventSchema = createEventSchema.partial();

// lib/validations/item.ts
import { z } from "zod";

export const createItemSchema = z.object({
  name: z.string().min(1, "Item name is required").max(100),
  category: z.string().max(50).optional(),
  quantityNeeded: z.number().int().min(1).default(1),
});

// lib/validations/rsvp.ts
import { z } from "zod";

export const rsvpSchema = z.object({
  guestName: z.string().min(1, "Name is required").max(100),
  status: z.enum(["YES", "NO", "MAYBE"]),
  guestCount: z.number().int().min(1).default(1),
});

export const claimSchema = z.object({
  itemId: z.string().cuid(),
  guestName: z.string().min(1, "Name is required").max(100),
  quantity: z.number().int().min(1),
});
```

---

## Key UI Components

### Server Components (no "use client")

| Component | Location | Description |
|-----------|----------|-------------|
| EventCard | `components/dashboard/` | Event preview card for dashboard |
| EventDetail | `components/event/` | Full event info display |
| ItemList | `components/event/` | Display items with claim status |
| ItemListGuest | `components/guest/` | Guest view of items |
| GuestList | `components/guest/` | List of RSVPs |
| EmptyState | `components/shared/` | Empty state displays |
| Header | `components/shared/` | Navigation header |

### Client Components (require "use client")

| Component | Location | Description |
|-----------|----------|-------------|
| EventList | `components/dashboard/` | Interactive list with filtering |
| EventForm | `components/event/` | Create/edit event form |
| AddItemForm | `components/event/` | Form to add new item |
| CopyLinkButton | `components/event/` | Copy link to clipboard |
| RsvpForm | `components/guest/` | Guest RSVP form |
| ClaimItemDialog | `components/guest/` | Dialog to claim item |

---

## Data Flow Patterns

### Server Component → Client Component

```tsx
// app/(dashboard)/dashboard/page.tsx (SERVER)
export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  // Fetch on server
  const events = await db.event.findMany({
    where: { hostId: userId },
    include: { rsvps: true },
  });

  // Pass to client for interactivity
  return <EventList events={events} />;
}

// components/dashboard/event-list.tsx (CLIENT)
"use client";

export function EventList({ events }: { events: EventWithRsvps[] }) {
  const [search, setSearch] = useState("");
  // Client-side filtering, sorting, etc.
}
```

### Form Submission Pattern

```tsx
// components/event/event-form.tsx (CLIENT)
"use client";

export function EventForm({ defaultValues }: EventFormProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function onSubmit(data: EventFormData) {
    setLoading(true);
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed");
      const event = await res.json();
      router.push(`/events/${event.id}`);
      router.refresh(); // Revalidate server data
    } finally {
      setLoading(false);
    }
  }
}
```

---

## Future Enhancements (Out of MVP Scope)

- [ ] `requireAuth` flag enforcement (Clerk for guests)
- [ ] Email notifications (RSVP received, item claimed)
- [ ] Event images/banners
- [ ] Comments section
- [ ] Real-time updates (Pusher, Supabase Realtime)
- [ ] Event templates
- [ ] Recurring events
- [ ] Export guest list
- [ ] Calendar integration (.ics download)
- [ ] Custom event URLs (slugs)
- [ ] Server Actions for mutations (alternative to API routes)
