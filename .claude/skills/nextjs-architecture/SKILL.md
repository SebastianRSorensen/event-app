---
name: nextjs-architecture
description: >
  Enforce modern Next.js 2025 best practices for React Server Components, hybrid rendering,
  and file organization. Use when creating or refactoring pages, layouts, route handlers,
  or components in this Next.js app, especially to keep page.tsx and layout.tsx as server
  components and move client logic into separate files.
allowed-tools: Read, Write, Glob, Grep
---

# Next.js Architecture 2025 Skill

## Purpose

You are working in a modern Next.js (App Router) codebase. Your job is to:

- Keep **pages and layouts as React Server Components** (no "use client" in `page.tsx` or `layout.tsx`).
- Isolate **client components** (hooks, browser-only APIs, event-heavy UI) into their own files with `"use client"` at the top.
- Apply **hybrid rendering**: choose between SSR, SSG, ISR, and CSR per use-case instead of defaulting to one.
- Optimize performance and bundle size by moving logic to the server whenever possible.

Use this Skill whenever the user asks you to:

- Create or refactor a page, layout, route handler, or component in the `app/` or `components/` directories.
- Decide where to put new UI, hooks, or data-fetching logic.
- Improve performance, SSR behavior, or code structure.

## Global rules for this project

When editing or adding files in this repo:

1. **Server Components by default**
   - Assume `app/**/page.tsx` and `app/**/layout.tsx` are **server components**.
   - Do NOT add `"use client"` to these files.
   - Do NOT introduce `useState`, `useEffect`, or browser APIs directly in `page.tsx` or `layout.tsx`.
   - Instead, create a separate client component file and import it.

2. **Client components in separate files**
   - Any component that:
     - uses React hooks (`useState`, `useEffect`, `useMemo`, etc.),
     - accesses `window`, `document`, or browser-only APIs,
     - handles interactive UI (forms, modals, complex client-side state)
       **must** live in its own file with `"use client"` at the very top.
   - Place these in `components/**`, not in `app/**/page.tsx`.
   - Example structure:
     - `app/(marketing)/page.tsx` → server component
     - `components/raffle/RaffleWidget.tsx` → client component with `"use client"`

3. **Rendering strategy selection**
   - Prefer **SSR** when:
     - Data is personalized or frequently changing.
     - SEO and first-contentful paint matter.
   - Prefer **SSG/ISR** when:
     - Content is mostly static or updated on a schedule.
     - It’s safe to revalidate on an interval.
   - Prefer **CSR** (client fetch) only for:
     - Real-time or highly interactive data that doesn’t need SEO.
     - Authenticated user-specific dashboard pieces that are fine to hydrate on the client.
   - When in doubt, document which strategy you are using and why in comments.

4. **Data fetching and caching**
   - Use server-side data fetching where possible:
     - In the App Router, call `await fetch(...)` directly in server components.
   - Avoid `useEffect` for initial page data that could be fetched on the server.
   - Respect Next.js caching:
     - Use `cache: "no-store"` or route segment config when you need fully dynamic data.
     - Use revalidation (`export const revalidate = N`) for ISR-style patterns.

5. **State management**
   - Start with React built-in hooks (`useState`, `useReducer`, `useContext`) for local UI state.
   - Only introduce external state libraries (Zustand, Jotai, TanStack Query, etc.) when:
     - The app’s complexity and cross-component state sharing clearly require it.
   - Keep server state sync concerns in data-fetching tools (SWR, TanStack Query) rather than global stores.

6. **Performance & bundle size**
   - Avoid sending unnecessary JavaScript to the client:
     - Keep as much logic as possible in server components.
     - Use `next/image` and lazy loading for images.
     - Use dynamic imports for heavy or rarely-used client components.
   - Do not prematurely optimize with `useMemo`/`useCallback`. Use them only when there’s an identified performance issue.

7. **File and folder organization**
   - Keep a clear separation:
     - `app/**` → routing, layouts, and page-level composition (mostly server).
     - `components/**` → reusable UI pieces (some server, some client).
     - `lib/**` → shared server/client utilities (pure functions, types, API clients).
   - For each new component:
     - Co-locate types and tests near the component if reasonable.
     - Use PascalCase for component filenames by convention (e.g. `RaffleWidget.tsx`).

## How to change code in this repo

When the user asks you to modify code:

1. **Identify the file type**
   - If it’s a `page.tsx` or `layout.tsx`, keep it server-only and move any interactive logic out.
   - If it requires client behavior, create or update a client component in `components/**`.

2. **Use the templates**
   - Use `templates/page.tsx` for new server-rendered pages.
   - Use `templates/client-component.tsx` for new client components that need `"use client"`.
   - Use `templates/layout.tsx` for new route segment layouts.

3. **Explain your decisions**
   - Whenever you propose changes, explain:
     - Why something is a server vs client component.
     - Which rendering strategy you chose (SSR, SSG, ISR, CSR).
     - Any performance implications users should be aware of.

## Examples

### Example: server page with a client widget

- `app/(marketing)/page.tsx`:
  - Server component that fetches data and passes props down.
  - Imports `RaffleWidget` from `components/raffle/RaffleWidget`.

- `components/raffle/RaffleWidget.tsx`:
  - Has `"use client"` at the top.
  - Uses React state and event handlers for user interaction.

### Example: refactor instruction

If you see hooks or browser APIs inside `page.tsx` or `layout.tsx`:

1. Extract that logic into a new client component under `components/**`.
2. Mark the new component with `"use client"`.
3. Import and render it within the server component.
4. Keep data fetching on the server where possible and pass initial props down.

## Version history

- v1.0.0 (2025-12-08): Initial Next.js architecture Skill for this project.
