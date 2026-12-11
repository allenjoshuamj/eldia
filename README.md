# Eldia

> An archive for the curious. A sanctuary for knowledge.

**Live:** https://eldia-theta.vercel.app/

Eldia is a community-driven knowledge-sharing platform where contributors can write and upload manuscripts privately, organize them into collections, publish selected works, and discover knowledge shared by others.

---

## Implemented Scope

### MVP 1 — Foundation
- **Application Shell & Responsive Navigation** (`src/components/layout/AppShell.tsx`)
  - Primary navigation across **The Grand Library** (`/library`), **My Archive** (`/archive`), and **The Observatory** (`/observatory`), with mobile drawer support and skip-to-content accessibility.
- **Landing Page & Design System** (`src/features/library/LandingPage.tsx`, `src/styles/index.css`)
  - Two complementary environments: **The Library** (forest-dark `#101812` / `#19251D`, antique-gold `#C6A66B`, sage `#849B83`, parchment text `#E8DFC9`) and **The Reading Chamber** (warm parchment `#F4EFE2` with dark ink `#22261F`).
  - Typography via **Cinzel**, **Cormorant Garamond**, and **Inter** (`index.html`), with `prefers-reduced-motion` support.
- **Supabase Authentication & Profile Setup** (`src/features/auth/`)
  - Email/password sign-in (`SignInPage.tsx`) and sign-up (`SignUpPage.tsx`) with field-level validation.
  - Session lifecycle handling for loading, authenticated, unauthenticated, expired, and unconfigured states (`AuthContext.tsx`).
  - Contributor profile creation and editing (`ProfileSetupPage.tsx`) with handle (`^[a-z0-9_]{3,24}$`), display name, and biography validation (`authService.ts`).
  - UX route protection (`ProtectedRoute.tsx`) for `/archive`, `/archive/new`, `/archive/:noteId`, `/observatory`, and `/profile/setup`.
- **Database Schema, RLS & Storage Baseline** (`supabase/migrations/0001_initial_foundation.sql`)
  - `public.profiles`: public contributor metadata (no emails or secrets), RLS enabled with owner-only `INSERT`/`UPDATE`.
  - `public.notes`: private-by-default manuscripts (`visibility in ('private', 'public')`), RLS enabled so private/archived notes are readable only by their author and public read access is restricted to published, non-archived public works.
  - Storage buckets: `private-manuscripts` (private, 10 MB PDF limit) and `public-manuscripts` (public, 10 MB PDF limit) with owner-scoped `<user_id>/...` policies.

### MVP 2 — Personal Archive
- **The Scriptorium** (`src/features/notes/ScriptoriumPage.tsx`, routes `/archive/new` and `/archive/:noteId`)
  - Warm parchment Reading Chamber writing surface for manuscript title, subject, summary, and body.
  - Explicit **Private / Public** visibility selector (defaults to **Private**).
  - PDF attachment upload (`<= 10 MB`, `application/pdf`), replacement, removal, and viewing via short-lived signed URLs (`createSignedUrl`) for private manuscripts.
  - Automatic bucket migration between `private-manuscripts` and `public-manuscripts` when visibility changes.
  - Archive/Restore and Delete with inline confirmation.
- **My Archive** (`src/features/notes/ArchivePage.tsx`, route `/archive`)
  - Search across titles, subjects, summaries, and manuscript body text.
  - Visibility filter (`All`, `Private`, `Public`) and `Show archived` toggle.
  - Clear `Private`, `Public`, and `Archived` status badges, PDF open links, archive/restore, and confirmed delete actions.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, React Router
- **Styling & UI:** Tailwind CSS v4, Lucide Icons, Framer Motion
- **Backend:** Supabase (PostgreSQL, Row Level Security, Auth, Storage)
- **Testing:** Vitest, Testing Library, jsdom
- **Deployment:** Vercel

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your Supabase project credentials:
   ```bash
   cp .env.example .env.local
   ```
   Required variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`

   Never commit `.env.local` or place a Supabase `service_role` key in any `VITE_` variable.

3. **Apply the database migration:**
   Run `supabase/migrations/0001_initial_foundation.sql` in your Supabase project's **SQL Editor** (or push via Supabase CLI).

4. **Start the development server:**
   ```bash
   npm run dev
   ```

---

## Deployment (Vercel)

Live production deployment: https://eldia-theta.vercel.app/

1. Push your repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/new) (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).
3. Add the environment variables in **Project Settings → Environment Variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
4. `vercel.json` is included so SPA routes (`/archive`, `/library`, `/sign-in`, etc.) rewrite cleanly to `/index.html`.
5. In Supabase (**Authentication → URL Configuration**), add your Vercel production URL (and preview URLs if needed) to **Site URL** and **Redirect URLs**.

---

## Available Scripts

| Script | Description |
| :--- | :--- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check (`tsc -b`) and build for production (`vite build`) |
| `npm run lint` | Run ESLint across the repository |
| `npm test` | Run the Vitest test suite once |
| `npm run test:watch` | Run Vitest in watch mode |

---

## Project Structure

```text
src/
  components/
    layout/        # AppShell and navigation
    ui/            # Button, FormFields, SurfaceCard, StatusBanner
  features/
    auth/          # AuthContext, ProtectedRoute, SignIn, SignUp, ProfileSetup
    library/       # LandingPage, LibraryPage
    notes/         # ArchivePage, ScriptoriumPage, notesService
    observatory/   # ObservatoryPage
  lib/
    supabase/      # Centralized Supabase client
    utils/         # Classname utilities
  styles/          # Design tokens and global CSS
  test/            # Vitest setup
  types/           # Domain TypeScript interfaces
supabase/
  config.toml
  migrations/      # SQL schema, RLS policies, and storage buckets
vercel.json        # SPA rewrite configuration for Vercel
```

---

## Roadmap

- **MVP 3 — Public Library:** Publish manuscripts, browse and search The Grand Library, filter by subject/tags, and read in The Reading Chamber.
- **MVP 4 — Community:** Collections, bookmarks, contributor profiles, comments, and follows.
