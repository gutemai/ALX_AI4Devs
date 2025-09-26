## Rationale for Project Structure & Tradeoffs

This project uses a **hybrid flat/nested structure** to balance clarity, scalability, and ease of navigation:

- **App Router (`app/`) is nested by route**: Each major feature (auth, polls, dashboard) gets its own folder, mirroring the URL structure. This makes it easy to reason about routing and find related files. For example, `app/poll/[id]/page.tsx` directly maps to `/poll/:id`.
  - *Tradeoff*: Deeply nested routes can lead to more folders, but this is offset by the clarity of URL-to-folder mapping and easier code splitting.

- **Components are flat by domain, nested for primitives**: 
  - `components/` holds feature-level React components (e.g., `CreatePollForm.tsx`, `PollDisplay.tsx`).
  - `components/ui/` contains Shadcn UI primitives, kept flat for easy reuse and discoverability.
  - *Tradeoff*: Flat structure in `components/ui/` avoids deep nesting, making it easy to import and update shared UI, but can grow large if too many primitives are added. Feature components are grouped by domain for maintainability.

- **Colocation of logic and UI**: Forms, actions, and types for a feature are kept close (e.g., poll creation form, types, and server actions are in `components/polls/` and `lib/`).
  - *Tradeoff*: Colocation improves feature encapsulation and onboarding, but can lead to some duplication if not managed. Shared logic is extracted to `lib/`.

- **Shared state strategy**: 
  - **Server Components** handle all data fetching and display, ensuring a single source of truth and minimizing client-side state.
  - **Client Components** (with `'use client'`) are used only for interactivity (e.g., form state, local UI), keeping local state minimal and isolated.
  - *Tradeoff*: This approach reduces bugs from stale client state and leverages Next.js's server rendering, but requires careful separation of server/client logic. Shared state across features is rare; if needed, use context providers in `components/`.

**Summary:**
- Flat for primitives and utilities, nested for features and routes.
- Colocate feature logic/UI for maintainability.
- Prefer server state, keep client state local and minimal.

This structure is designed for rapid iteration, clear ownership, and easy scaling as new features are added.

# Copilot Instructions for Polling App

## Project Overview
Polling App is a modern web application for creating, sharing, and voting on polls. It uses Next.js (App Router), TypeScript, Supabase, and Tailwind CSS. Key features include real-time voting, QR code sharing, and user authentication.

## Architecture & Patterns
- **App Structure:**
  - `app/` — Next.js App Router pages, layouts, and error handling
  - `components/` — Custom React components
  - `components/ui/` — shadcn/ui-based UI primitives (always prefer for UI)
  - `lib/` — Supabase client, server actions, types, and utilities
- **Data Flow:**
  - Use **Server Components** for all data fetching and display
  - Use **Server Actions** for all mutations (creating polls, voting, etc.)
  - All DB/auth logic goes through the Supabase client (`lib/supabase.ts`)
  - All secrets/keys must be loaded from environment variables (never hardcode)
- **Forms:**
  - Use React Hook Form + Zod for validation (see `components/polls/CreatePollForm.tsx`)
  - Submit forms via Server Actions, not client fetch or API routes
- **Styling:**
  - Use Tailwind CSS and shadcn/ui components for all UI
- **QR Codes:**
  - Use `qrcode.react` for poll sharing (see poll creation success UI)

## Project Conventions
- **Component Naming:** PascalCase for components, camelCase for utilities/actions
- **Error Handling:** Use try/catch in server actions; use `error.tsx` for route errors
- **State:** Use local state only in Client Components (with `'use client'` directive)
- **No API Routes:** Never use `/api` or fetch for form submissions—always use Server Actions
- **Types:** Centralize all types in `lib/types.ts`
- **Database:** Use the schema in `supabase-schema.sql` and follow RLS policies

## Developer Workflows
- **Install:** `npm install` in `polling-app/`
- **Run Dev Server:** `npm run dev` in `polling-app/`
- **Environment:** Copy `.env.local` template from README and fill in Supabase keys
- **Database:** Use `supabase-schema.sql` to set up tables and policies in Supabase
- **Add Features:**
  1. Create UI in `components/` or `components/ui/`
  2. Add types to `lib/types.ts`
  3. Add Server Actions to `lib/actions.ts`
  4. Add/modify routes in `app/`

## Examples & References
- **Form pattern:** `components/polls/CreatePollForm.tsx`
- **Server Actions:** `lib/actions.ts`
- **Supabase client setup:** `lib/supabase.ts`
- **Type definitions:** `lib/types.ts`
- **Database schema:** `supabase-schema.sql`

## AI Agent Checklist
- Use Server Components for all data fetching
- Use Server Actions for all mutations
- Use Supabase client for all DB/auth
- Use shadcn/ui for all UI
- Never hardcode secrets—use env vars
- Follow file/folder naming conventions
- Reference `README.md` and `.cursor/rules/project-spec.mdc` for rationale and details
