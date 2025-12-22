# Next.js 2025 Architecture Reference

This file summarizes key practices for this project:

- **Rendering**
  - Mix SSR, SSG, ISR, and CSR per page (hybrid rendering).
  - Use SSR or SSG for anything SEO-sensitive or content-heavy.
  - Use CSR sparingly for highly interactive or real-time-only sections.

- **Server vs Client components**
  - `app/**/page.tsx` and `app/**/layout.tsx` are server components.
  - Client components live in `components/**` with `"use client"` and can use hooks.

- **State**
  - Start with `useState`, `useReducer`, `useContext`.
  - Introduce external state libraries only when justified by complexity.

- **Performance**
  - Prefer server fetching and streaming over client-only fetch + spinners.
  - Use `<Image />` with lazy loading; dynamically import heavy widgets.
  - Avoid unnecessary client bundles for static/marketing content.

- **Folder conventions for this repo**
  - `app/(marketing)` for marketing pages.
  - `app/(app)` or similar for authenticated dashboard.
  - `components/ui` for shared UI primitives (buttons, inputs).
  - `components/raffle` for Cascade Raffle–specific components.
  - `lib/**` for domain logic and shared helpers.

For scaffolding, see the templates in `templates/`.
