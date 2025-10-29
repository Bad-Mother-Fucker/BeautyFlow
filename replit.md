# Beauty Center Management System - SaaS Platform

## Overview

This is a comprehensive SaaS management system designed for beauty centers and aesthetic clinics. The application provides end-to-end management of clients, appointments, treatments, products, promotions, opportunities (leads and customers), purchases, supplier orders, and financial reporting. It follows a modern full-stack architecture with a React frontend and Express backend, using PostgreSQL for data persistence.

The system is inspired by professional platforms like Fresha and Square Appointments, emphasizing workflow efficiency, data clarity, and a polished, professional interface suitable for premium beauty service businesses.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System:**
- **React 18** with TypeScript for type-safe component development
- **Vite** as the build tool and development server
- **Wouter** for lightweight client-side routing
- **TanStack Query (React Query)** for server state management, caching, and data fetching

**UI Component System:**
- **shadcn/ui** component library built on Radix UI primitives
- **Tailwind CSS** for utility-first styling with custom design tokens
- **Class Variance Authority (CVA)** for component variant management
- Typography: Poppins for headings/UI elements, Inter for body text
- Custom theme system supporting light/dark modes with CSS variables

**Form Management:**
- **React Hook Form** for performant form state management
- **Zod** for schema validation (shared between client and server)
- **@hookform/resolvers** for Zod integration

**Design Philosophy:**
- Hybrid approach: Material Design foundations with beauty industry refinement
- Information hierarchy through typography weight, spacing, and visual grouping
- Sidebar navigation (280px fixed) with content area layout
- Contextual density: data-rich dashboards, breathing room in detail views

### Backend Architecture

**Server Framework:**
- **Express.js** with TypeScript running in ESM mode
- RESTful API design following resource-based routing patterns
- Middleware-based request processing pipeline

**Authentication & Session Management:**
- **Replit Auth** (OpenID Connect) for user authentication
- **Passport.js** with OpenID Client strategy
- **express-session** with PostgreSQL session store (connect-pg-simple)
- Session-based authentication with 7-day cookie lifetime
- API key authentication system for public endpoints

**Database Layer:**
- **Drizzle ORM** for type-safe database operations
- Schema-first approach with TypeScript inference
- Shared schema definitions between client and server via `@shared/schema`
- Migration management through drizzle-kit

**Data Access Pattern:**
- Centralized storage layer (`server/storage.ts`) providing CRUD operations for all entities
- Type-safe database queries using Drizzle's query builder
- Relationship management through junction tables for many-to-many associations

### Database Architecture

**Database System:**
- **PostgreSQL** (via Neon serverless with WebSocket support)
- Connection pooling using @neondatabase/serverless

**Schema Design:**
Core entities include:
- **Users & Authentication**: users, sessions tables (required for Replit Auth)
- **Staff Management**: operatori (operators/staff members)
- **Client Management**: contatti (contacts), clienti (clients)
- **Service Catalog**: trattamenti (treatments), prodotti (products), promozioni (promotions)
- **Opportunity Tracking**: opportunityLead, opportunityCustomer
- **Scheduling**: appuntamenti (appointments)
- **Sales**: acquisti (purchases), purchaseItems
- **Inventory**: ordiniProdotti (supplier orders), ordiniProdottiItem
- **Financial Reporting**: reportGiornaliero (daily reports), reportMensile (monthly reports), spese (expenses)
- **Organization**: tag (for client categorization), apiKeys

**Relationship Patterns:**
- Many-to-many relationships through junction tables:
  - clientiPromozioni (clients ↔ promotions)
  - clientiTag (clients ↔ tags)
  - appuntamentiTrattamenti (appointments ↔ treatments)
  - trattamentiProdotti (treatments ↔ products)
  - acquistiPromozioni (purchases ↔ promotions)

**Data Validation:**
- Zod schemas generated from Drizzle schema using drizzle-zod
- Single source of truth for validation rules shared across client and server

### API Structure

**Endpoint Organization:**
- `/api/auth/*` - Authentication (login, logout, user session)
- `/api/clienti` - Client management CRUD
- `/api/operatori` - Staff management
- `/api/trattamenti` - Treatment catalog
- `/api/prodotti` - Product inventory
- `/api/promozioni` - Promotions management
- `/api/appuntamenti` - Appointment scheduling
- `/api/acquisti` - Purchase/sales transactions
- `/api/opportunity-lead` - Lead opportunity pipeline
- `/api/opportunity-customer` - Customer opportunity pipeline
- `/api/ordini-fornitori` - Supplier orders
- `/api/report-giornaliero` - Daily operational reports
- `/api/report-mensile` - Monthly financial reports
- `/api/tag` - Tag management for client categorization
- `/api/api-keys` - API key management for external integrations

**Response Patterns:**
- JSON responses for all API endpoints
- Standardized error handling with HTTP status codes
- Request logging middleware for API routes

## External Dependencies

### Core Dependencies

**Authentication:**
- **Replit Auth (OpenID Connect)**: Provides OAuth2/OIDC authentication flow
- **passport**: Authentication middleware framework
- **openid-client**: OpenID Connect certified client library

**Database:**
- **@neondatabase/serverless**: PostgreSQL connection with WebSocket support
- **drizzle-orm**: Type-safe ORM for database operations
- **drizzle-zod**: Schema-to-Zod validator generator
- **connect-pg-simple**: PostgreSQL session store for express-session

**UI Components:**
- **@radix-ui/***: Unstyled, accessible component primitives (20+ components including dialogs, dropdowns, popovers, etc.)
- **cmdk**: Command palette component
- **lucide-react**: Icon library
- **recharts**: Charting library for data visualization

**Form & Validation:**
- **react-hook-form**: Form state management
- **zod**: Schema validation
- **@hookform/resolvers**: Validation resolver for React Hook Form

**Utilities:**
- **date-fns**: Date manipulation and formatting
- **clsx** + **tailwind-merge**: Conditional className utilities
- **nanoid**: Unique ID generation
- **memoizee**: Function memoization

**Development:**
- **vite**: Frontend build tool and dev server
- **tsx**: TypeScript execution for Node.js
- **esbuild**: JavaScript bundler for production builds
- **@replit/vite-plugin-***: Replit-specific development tooling (runtime error overlay, cartographer, dev banner)

### Environment Variables Required

- `DATABASE_URL`: PostgreSQL connection string (Neon serverless)
- `SESSION_SECRET`: Secret key for session encryption
- `REPL_ID`: Replit workspace identifier (for OIDC)
- `ISSUER_URL`: OpenID Connect issuer URL (defaults to https://replit.com/oidc)

### Build & Deployment

**Development Mode:**
- Frontend: Vite dev server with HMR
- Backend: tsx with file watching
- Concurrent execution of client and server

**Production Build:**
- Frontend: Vite build to `dist/public`
- Backend: esbuild bundle to `dist/index.js`
- Static asset serving from Express

**Database Migrations:**
- Schema changes managed through `drizzle-kit push`
- Migrations stored in `/migrations` directory