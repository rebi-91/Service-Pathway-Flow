# Pharmacy First Clinical Assessment System

## Overview

This is a clinical decision support application for NHS Pharmacy First services. It provides pharmacists with structured pathways to assess and triage patients for common conditions (UTI, Impetigo, and others). The system guides practitioners through clinical questions, records outcomes, and maintains an audit trail of assessments.

The application follows a full-stack TypeScript architecture with React frontend and Express backend, using PostgreSQL for data persistence.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight alternative to React Router)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Animations**: Framer Motion for clinical flow transitions
- **Build Tool**: Vite with HMR support

The frontend is organized around:
- `client/src/pages/` - Route-level components (Home, Assessment, History)
- `client/src/components/ui/` - Reusable shadcn/ui components
- `client/src/hooks/` - Custom hooks for data fetching and UI logic
- `client/src/PharmacyFirstStandalone.tsx` - Main clinical pathway interface

### Backend Architecture
- **Framework**: Express 5 on Node.js
- **Database ORM**: Drizzle ORM with PostgreSQL
- **API Design**: RESTful endpoints defined in `shared/routes.ts`
- **Validation**: Zod schemas for request/response validation

Key server files:
- `server/index.ts` - Express app setup and middleware
- `server/routes.ts` - API route handlers
- `server/storage.ts` - Database access layer using repository pattern
- `server/db.ts` - Database connection pool

### Shared Code
The `shared/` directory contains code used by both frontend and backend:
- `schema.ts` - Drizzle table definitions and Zod schemas
- `routes.ts` - API contract definitions with typed inputs/outputs

### Data Model
Single table design for assessments:
- `assessments` - Stores completed clinical pathways with service type, age band, outcome, and the full pathway (questions/answers) as JSONB

### Development vs Production
- Development uses Vite dev server with HMR
- Production serves pre-built static files from `dist/public`
- Build process uses esbuild for server bundling with specific dependencies allowlisted

## External Dependencies

### Database
- **PostgreSQL** - Primary data store
- **Drizzle ORM** - Type-safe database queries
- **connect-pg-simple** - Session storage (available but sessions not currently implemented)

### UI Component Library
- **shadcn/ui** - Pre-built accessible components based on Radix UI primitives
- **Radix UI** - Underlying headless component primitives
- **Tailwind CSS** - Utility-first styling

### API & Data
- **Zod** - Runtime type validation for API contracts
- **TanStack Query** - Client-side data fetching and caching

### Build & Development
- **Vite** - Frontend build tool with React plugin
- **esbuild** - Server bundling for production
- **TypeScript** - Type checking across the codebase

### Fonts
- Google Fonts: Inter (body) and Outfit (display headings)