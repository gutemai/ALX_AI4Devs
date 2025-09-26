# Copilot Instructions for Polling App

## Project Overview
This is a modern polling web app built with Next.js (App Router), TypeScript, Supabase, and Tailwind CSS. It enables users to create, share, and vote on polls, with real-time updates and QR code sharing.

## Architecture & Key Patterns
- **App Structure:**
  - `app/` — Next.js routes (pages, layouts, error handling)
  - `components/` — Custom React components
  - `components/ui/` — shadcn/ui components (prefer for UI)
  - `lib/` — Supabase client, server actions, utility functions
- **Data Flow:**
  - Use **Server Components** for data fetching and display
  - Use **Server Actions** for mutations (creating polls, voting)
  - Use the Supabase client for all DB/auth interactions
  - Use environment variables for all secrets/keys (never hardcode)
- **Forms:**
  - Use React Hook Form + Zod for validation
  - Submit forms via Server Actions (not client fetch)
- **Styling:**
  - Use Tailwind CSS and shadcn/ui components
- **QR Codes:**
  - Use `qrcode.react` for generating QR codes for poll sharing

## Conventions
- **Component Naming:** PascalCase for components, camelCase for utilities/actions
- **Error Handling:** Use try/catch in server actions; use `error.tsx` for route errors
- **State:** Use local state only in Client Components (with `use client` directive)
- **No API Routes:** Do not use separate API route handlers for form submissions—use Server Actions

## Developer Workflows
- **Install:** `npm install` in `polling-app/`
- **Run Dev Server:** `npm run dev` in `polling-app/`
- **Env Setup:** Copy `.env.local` template from README and fill in Supabase keys
- **Supabase:** Use provided SQL in `supabase-schema.sql` to set up tables

## Examples
- See `components/polls/CreatePollForm.tsx` for form pattern
- See `lib/actions.ts` for server actions
- See `lib/supabase.ts` for Supabase client setup

## Checklist for AI Agents
- Use Server Components for data fetching
- Use Server Actions for mutations
- Use Supabase client for DB/auth
- Use shadcn/ui for UI
- Never hardcode secrets—use env vars
- Follow file/folder naming conventions

Refer to `README.md` and `.cursor/rules/project-spec.mdc` for more details and rationale behind these patterns.
