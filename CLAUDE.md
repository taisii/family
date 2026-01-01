# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A family business management application for cleaning service invoicing, built with Next.js 16 (App Router) and TypeScript. The app manages cleaning records, apartments, clients, invoices, and billing information with Google OAuth authentication.

## Common Commands

```bash
bun dev              # Start development server with Turbopack
bun build            # Build for production (clears .next, generates Prisma, builds)
bun run lint         # Run Biome

# Database
bun prisma:generate  # Generate Prisma client
bun prisma:migrate   # Run database migrations (dev)
bun prisma:studio    # Open Prisma Studio GUI
bun prisma:seed      # Seed database with bun prisma/seed.ts
```

## Post-implementation Checks

After implementing changes, run the following commands:

```bash
bun knip
bun run lint
bun run typecheck
```

## Architecture

### Directory Structure

- `app/` - Next.js App Router pages and API routes
- `components/` - Reusable React components
  - `ui/` - shadcn/ui components
  - `pdf/` - Invoice PDF generation with @react-pdf/renderer
  - `common/` - Shared state components (empty, error, loading)
- `lib/` - Utility functions and Prisma client singleton
- `service/` - Business logic layer for database operations
- `auth.ts` - NextAuth.js v5 configuration with Google OAuth

### Key Patterns

**Server Actions**: Dashboard features use Server Actions in `actions.ts` files (e.g., `app/dashboard/invoice/actions.ts`). Actions wrap service functions and handle authentication.

**Data Fetching**: SWR for client-side caching, configured in `app/components/Providers.tsx` with fetch. Fetchers in `lib/fetchers.ts`.

**Authentication Flow**:
1. `middleware.ts` protects `/dashboard/*` and `/profile/*` routes
2. `auth.ts` handles Google OAuth, creates users on first login
3. `service/user.ts` provides `getCurrentAuthenticatedUser()` for Server Actions/API routes

**PDF Generation**: Invoice PDFs use @react-pdf/renderer with modular components in `components/pdf/`. Documents support multi-page pagination (15 items per page).

### Database Schema (PostgreSQL via Prisma)

Core entities: User, Client, Apartment, CleaningRecord, Invoice, InvoiceItem, BillingInfo, StandardItem

- Users own their data (cleaning records, invoices, billing info)
- Clients have many Apartments; Apartments track cleaning unit prices
- InvoiceItems can link to either CleaningRecord or StandardItem

### Dashboard Module Pattern

Each dashboard feature follows:
```
app/dashboard/{feature}/
  ├── page.tsx           # Page component
  ├── actions.ts         # Server Actions
  ├── types.ts           # Feature-specific types
  ├── _components/       # Feature-specific components
  └── _hooks/            # Feature-specific hooks (use{Feature}Data.ts)
```

## Environment Variables Required

- `DATABASE_URL` - PostgreSQL connection string
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` - Google OAuth credentials
- `NEXTAUTH_SECRET` - NextAuth.js secret
