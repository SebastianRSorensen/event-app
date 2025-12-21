# Event Coordinator App – Implementation Plan

## Overview

A web application for coordinating events (dinner parties, potlucks, gatherings) where hosts can create events and share them with guests via a public link. Solves the problem of scattered information in group chats and coordinates "who brings what" for potluck-style events.

---

## Tech Stack

| Layer       | Technology                     |
| ----------- | ------------------------------ |
| Framework   | Next.js 16+ (App Router)       |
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

## Project Structure

```
src/
├── app/
│   ├── (auth)/
│   │   ├── sign-in/[[...sign-in]]/page.tsx
│   │   └── sign-up/[[...sign-up]]/page.tsx
│   │
│   ├── (dashboard)/
│   │   ├── layout.tsx              # Auth-protected layout (Clerk)
│   │   ├── dashboard/page.tsx      # List host's events
│   │   └── events/
│   │       ├── new/page.tsx        # Create event form
│   │       └── [id]/
│   │           ├── page.tsx        # Host view event detail
│   │           └── edit/page.tsx   # Edit event form
│   │
│   ├── e/[publicId]/               # Public guest view
│   │   └── page.tsx
│   │
│   ├── api/
│   │   ├── events/
│   │   │   ├── route.ts            # POST: create event, GET: list host events
│   │   │   └── [id]/
│   │   │       ├── route.ts        # GET, PUT, DELETE event
│   │   │       └── items/
│   │   │           ├── route.ts    # POST: add item
│   │   │           └── [itemId]/
│   │   │               └── route.ts # DELETE: remove item
│   │   │
│   │   └── public/
│   │       └── [publicId]/
│   │           ├── route.ts        # GET: event details (guest)
│   │           ├── rsvp/
│   │           │   └── route.ts    # POST: create RSVP, PUT: update RSVP
│   │           └── claim/
│   │               └── route.ts    # POST: claim item, DELETE: unclaim
│   │
│   ├── layout.tsx                  # Root layout with ClerkProvider
│   └── page.tsx                    # Landing page
│
├── components/
│   ├── ui/                         # shadcn components (button, card, input, etc.)
│   ├── event-form.tsx              # Create/edit event form
│   ├── item-list.tsx               # Display items with claim status
│   ├── add-item-form.tsx           # Form to add new item (host)
│   ├── rsvp-form.tsx               # Guest RSVP form
│   ├── claim-item-dialog.tsx       # Dialog to claim item (guest)
│   ├── guest-list.tsx              # List of RSVPs
│   ├── event-card.tsx              # Event preview card for dashboard
│   └── copy-link-button.tsx        # Copy event link to clipboard
│
├── lib/
│   ├── db.ts                       # Prisma client singleton
│   ├── utils.ts                    # cn() helper and utilities
│   └── validations/
│       ├── event.ts                # Zod schemas for event
│       ├── item.ts                 # Zod schemas for item
│       └── rsvp.ts                 # Zod schemas for RSVP and claims
│
├── middleware.ts                   # Clerk auth middleware
│
└── types/
    └── index.ts                    # Shared TypeScript types
```

---

## Implementation Phases

### Phase 1: Project Setup

1. Initialize Next.js project with TypeScript and App Router
   ```bash
   npx create-next-app@latest event-coordinator --typescript --tailwind --eslint --app --src-dir
   ```

2. Install dependencies
   ```bash
   npm install @clerk/nextjs prisma @prisma/client zod
   npm install -D @types/node
   npx shadcn@latest init
   ```

3. Initialize Prisma
   ```bash
   npx prisma init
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

5. Set up Clerk provider in root layout

6. Create Prisma schema and run migration
   ```bash
   npx prisma migrate dev --name init
   npx prisma generate
   ```

7. Create Prisma client singleton (lib/db.ts)

8. Set up middleware.ts for Clerk protected routes

9. Install shadcn components
   ```bash
   npx shadcn@latest add button card input label textarea select dialog badge
   ```

---

### Phase 2: Host Authentication & Dashboard

1. Create Clerk auth pages
   - `(auth)/sign-in/[[...sign-in]]/page.tsx`
   - `(auth)/sign-up/[[...sign-up]]/page.tsx`

2. Create protected dashboard layout
   - `(dashboard)/layout.tsx` with Clerk's auth check
   - Include navigation header with user button

3. Create dashboard page
   - List all events where `hostId` matches current user
   - Show event cards with title, date, RSVP count
   - "Create Event" button
   - Empty state for no events

4. API: GET /api/events
   - Return events for authenticated user

---

### Phase 3: Event CRUD (Host)

1. Create event form component
   - Fields: title, description, dateTime, location
   - Zod validation
   - Submit handler

2. Create event page
   - `(dashboard)/events/new/page.tsx`
   - Use event form component
   - Redirect to event detail on success

3. API: POST /api/events
   - Validate input with Zod
   - Create event with Clerk userId as hostId
   - Return created event

4. Event detail page (host view)
   - `(dashboard)/events/[id]/page.tsx`
   - Show all event info
   - Display shareable link with copy button
   - List items with add/remove functionality
   - Show RSVPs and claims

5. Edit event page
   - `(dashboard)/events/[id]/edit/page.tsx`
   - Pre-filled event form
   - Update on submit

6. API: GET/PUT/DELETE /api/events/[id]
   - Verify ownership (hostId === current user)
   - Handle each method appropriately

7. Add item functionality
   - Add item form (name, category, quantity)
   - API: POST /api/events/[id]/items
   - API: DELETE /api/events/[id]/items/[itemId]

---

### Phase 4: Public Guest View

1. Guest event page
   - `e/[publicId]/page.tsx`
   - Fetch event by publicId (not id)
   - Display event info prominently
   - Show date/time formatted nicely
   - Show location (link to Google Maps if possible)

2. API: GET /api/public/[publicId]
   - Return event with items, claims, and RSVPs
   - No auth required
   - Calculate remaining quantity for each item

3. RSVP form component
   - Name input
   - Status select (Yes / No / Maybe)
   - Guest count input (how many people total)
   - Submit creates or updates RSVP (upsert by name)

4. API: POST/PUT /api/public/[publicId]/rsvp
   - Upsert RSVP by eventId + guestName
   - Return updated RSVP

5. Item list component (guest view)
   - Show each item with category badge
   - Display: needed, claimed, remaining
   - List who claimed what
   - "Claim" button opens dialog

6. Claim item dialog
   - Name input
   - Quantity input (max: remaining)
   - Submit claim

7. API: POST /api/public/[publicId]/claim
   - Create ItemClaim
   - Validate quantity doesn't exceed remaining

8. API: DELETE /api/public/[publicId]/claim
   - Remove claim by id
   - Allow guests to unclaim (by matching guestName)

9. Guest list component
   - Show all RSVPs with status badges
   - Show total guest count (sum of guestCount where status=YES)

---

### Phase 5: Polish & UX

1. Loading states
   - Skeleton loaders for event pages
   - Loading spinners for form submissions

2. Error handling
   - Toast notifications for errors
   - Form validation errors inline
   - 404 page for invalid event links

3. Empty states
   - No events on dashboard
   - No items on event
   - No RSVPs yet

4. Mobile responsiveness
   - Test all pages on mobile
   - Responsive navigation
   - Touch-friendly buttons

5. Copy link button
   - Copy `{baseUrl}/e/{publicId}` to clipboard
   - Show success toast

6. Date/time formatting
   - Use consistent, localized format
   - Consider showing "in X days" relative time

7. Landing page
   - Brief explanation of the app
   - "Get Started" → sign up
   - Maybe show a demo event screenshot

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

### Event Card (Dashboard)
- Title, date, location preview
- Badge showing RSVP count
- Link to event detail

### Event Form
- Title (required)
- Description (textarea)
- Date and time picker
- Location input
- Submit button with loading state

### Item List (Host View)
- Item name, category, quantity needed
- Delete button
- Show claims underneath

### Item List (Guest View)
- Item name, category badge
- Progress: "2 of 3 claimed"
- List of claims (name, quantity)
- Claim button (disabled if fully claimed)

### RSVP Form
- Name input
- Status radio/select (Yes, No, Maybe)
- Guest count (only shown if Yes/Maybe)
- Submit button

### Claim Dialog
- Triggered by "Claim" button on item
- Name input
- Quantity input with max validation
- Submit and cancel buttons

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
