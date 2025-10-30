# Beauty Center Management System - SaaS Platform

## Overview
This is a comprehensive SaaS management system for beauty centers and aesthetic clinics, offering end-to-end management of clients, appointments, treatments, products, promotions, leads, purchases, supplier orders, and financial reporting. It aims to provide workflow efficiency, data clarity, and a professional interface, inspired by platforms like Fresha and Square Appointments.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework:** React 18 with TypeScript, using Vite for building and Wouter for routing.
- **Data Management:** TanStack Query for server state management.
- **UI/UX:** shadcn/ui component library built on Radix UI, styled with Tailwind CSS and CVA for component variants. Features a custom theme with light/dark modes and a sidebar navigation. Typography uses Poppins and Inter.
- **Forms:** React Hook Form for state management with Zod for validation, ensuring shared schemas between client and server.

### Backend Architecture
- **Server:** Express.js with TypeScript (ESM mode), following RESTful API design.
- **Authentication:** Replit Auth (OpenID Connect) via Passport.js, with express-session and a PostgreSQL session store. Includes API key authentication for public endpoints.
- **Role Management:** User roles are persisted from OIDC claims during login. The `upsertUser` function in `server/replitAuth.ts` saves the `role` claim to the database (defaults to "operatrice" if not provided). All authorization checks retrieve the user role from the database via `storage.getUser()` rather than from session claims, ensuring consistency.
- **Database Layer:** Drizzle ORM for type-safe operations, schema-first approach with shared schema definitions via `@shared/schema`. Migrations managed by drizzle-kit.
- **Data Access:** Centralized storage layer (`server/storage.ts`) for CRUD operations with type-safe Drizzle queries.

### Database Architecture
- **System:** PostgreSQL (via Neon serverless with WebSocket support).
- **Schema:** Core entities include Users, Staff (`operatori`), Clients (`clienti`), Service Catalog (`trattamenti`, `prodotti`, `promozioni`), Opportunities, Scheduling (`appuntamenti`), Sales (`acquisti`), Inventory, Financial Reporting, and Organization (`tag`, `apiKeys`).
- **Treatment Catalog:** A catalog-based model with `trattamenti` (treatment definitions with JSONB versioned pricing) and `appuntamentiTrattamenti` (individual treatment instances with execution-specific parameters like `zona`, `step`, `joule`, `impulsi`).
- **Relationships:** Many-to-many relationships are handled via junction tables.
- **Validation:** Zod schemas are generated from Drizzle for shared client/server validation.

### API Structure
- **Endpoints:** Organized by domain (e.g., `/api/auth`, `/api/clienti`, `/api/appuntamenti`, `/api/trattamenti`, etc.).
- **Responses:** Standardized JSON responses with HTTP status codes for error handling.

### Appointment State Management
- **Stati Available:** `aperto` (default), `chiuso`, `rinviato`, `annullato`
- **State Transitions:** Managed via PATCH `/api/appuntamenti/:id/stato` endpoint with automatic `presenza` updates:
  - `chiuso` → sets `presenza=true` (client attended)
  - `rinviato` / `annullato` → sets `presenza=false` (client did not attend)
- **Role-Based Permissions:** 
  - **Operatrice**: Can only change appointment stato when it is `aperto`. Appointments in states `chiuso`, `rinviato`, `annullato` are read-only (cannot change stato or edit treatments).
  - **Gestore/Amministratore**: Can always change appointment stato and edit treatments regardless of current stato.
- **Read-Only Mode:** When active, disables treatment instance editing (add/edit/delete), displays "Sola lettura" badge, and hides action buttons.
- **Operator Assignment Workflow:**
  - Treatment instances can be added WITHOUT assigning an operator (`operatoreId` is nullable in database)
  - Operator assignment occurs at appointment closure via dedicated dialog
  - On closure, the selected operator is assigned to ALL treatment instances of that appointment via `POST /api/appuntamenti/:id/chiudi` endpoint
  - Backend validates that `operatoreId` is provided when closing (returns 400 if missing)
  - Frontend disables closure confirmation button until operator is selected
- **Treatment Instance Validation:** Treatment instances require `zona`, `step`, `durata`, `prezzo` fields when created. The `operatoreId` field is nullable and gets assigned at appointment closure.

## External Dependencies

### Core Dependencies
- **Authentication:** Replit Auth (OpenID Connect), `passport`, `openid-client`.
- **Database:** `@neondatabase/serverless`, `drizzle-orm`, `drizzle-zod`, `connect-pg-simple`.
- **UI Components:** `@radix-ui/*`, `cmdk`, `lucide-react`, `recharts`.
- **Form & Validation:** `react-hook-form`, `zod`, `@hookform/resolvers`.
- **Utilities:** `date-fns`, `clsx`, `tailwind-merge`, `nanoid`, `memoizee`.
- **Development Tools:** `vite`, `tsx`, `esbuild`, `@replit/vite-plugin-*`.

### Environment Variables Required
- `DATABASE_URL` (PostgreSQL connection string)
- `SESSION_SECRET` (Session encryption key)
- `REPL_ID` (Replit workspace identifier)
- `ISSUER_URL` (OpenID Connect issuer URL)