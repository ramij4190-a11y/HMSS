# MedPortal - Hospital Management System

## Overview

MedPortal is a comprehensive hospital management system built with a modern full-stack architecture. The application provides functionality for managing doctors, patients, appointments, and generating medical reports through an intuitive web interface.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized builds
- **UI Library**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom medical theme colors
- **State Management**: TanStack Query (React Query) for server state
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL (via Neon serverless)
- **Authentication**: Replit Auth with OpenID Connect
- **Session Management**: Express sessions with PostgreSQL store

### Project Structure
- `client/` - React frontend application
- `server/` - Express.js backend API
- `shared/` - Shared TypeScript schemas and types
- `migrations/` - Database migration files

## Key Components

### Authentication System
- **Provider**: Replit Auth using OpenID Connect
- **Session Storage**: PostgreSQL-backed sessions with connect-pg-simple
- **User Management**: User profiles stored in PostgreSQL with automatic upserts
- **Authorization**: Route-level protection with authentication middleware

### Database Schema
The application uses Drizzle ORM with PostgreSQL and includes:

- **Users Table**: Stores user profiles from Replit Auth
- **Sessions Table**: Manages user sessions
- **Doctors Table**: Doctor profiles with specialization, licensing, and availability status
- **Patients Table**: Patient records with medical history and contact information
- **Appointments Table**: Scheduling system linking doctors and patients with timestamps

### API Layer
RESTful API endpoints organized by entity:
- `/api/auth/*` - Authentication and user management
- `/api/doctors/*` - Doctor CRUD operations
- `/api/patients/*` - Patient CRUD operations  
- `/api/appointments/*` - Appointment scheduling and management
- `/api/dashboard/stats` - Dashboard statistics aggregation

### User Interface
- **Design System**: Medical-themed interface using Shadcn/ui components
- **Navigation**: Sidebar-based layout with role-based access
- **Forms**: Dynamic forms with real-time validation
- **Data Tables**: Sortable, filterable tables for entity management
- **Reports**: PDF generation for patient and appointment reports

## Data Flow

1. **Authentication Flow**: Users authenticate via Replit Auth, sessions stored in PostgreSQL
2. **API Requests**: Frontend uses TanStack Query for caching and state management
3. **Database Operations**: Drizzle ORM handles type-safe database interactions
4. **Real-time Updates**: Query invalidation ensures data consistency across components

## External Dependencies

### Database
- **Neon PostgreSQL**: Serverless PostgreSQL database
- **Connection**: Uses `@neondatabase/serverless` driver for edge-compatible connections

### Authentication
- **Replit Auth**: Handles user authentication and profile management
- **OpenID Connect**: Standard authentication protocol implementation

### Firebase Integration
- **Configuration**: Connected to attendease-7b78c Firebase project
- **Project ID**: attendease-7b78c
- **Auth Domain**: attendease-7b78c.firebaseapp.com
- **Storage Bucket**: attendease-7b78c.appspot.com
- **Status**: Ready for integration, service account key needs to be properly configured
- **Collections**: appointments, doctors, patients, users (existing Firestore data)

#### Firebase Setup Instructions
To complete the Firebase integration:
1. The FIREBASE_SERVICE_ACCOUNT_KEY environment variable needs to contain the complete JSON service account file
2. Currently it contains only the private key portion, causing JSON parsing errors
3. Once properly configured, the app will automatically switch to your existing Firestore collections
4. All existing PostgreSQL functionality will seamlessly transfer to Firebase Firestore

### UI Libraries
- **Radix UI**: Headless UI primitives for accessibility
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library for consistent iconography

### PDF Generation
- **jsPDF**: Client-side PDF generation for medical reports

## Deployment Strategy

### Development
- **Server**: TypeScript execution via `tsx` for hot reloading
- **Client**: Vite dev server with HMR (Hot Module Replacement)
- **Database**: Drizzle Kit for schema management and migrations

### Production Build
- **Frontend**: Vite builds optimized static assets to `dist/public`
- **Backend**: esbuild bundles server code to `dist/index.js`
- **Static Serving**: Express serves built frontend from production build

### Environment Configuration
- `DATABASE_URL`: PostgreSQL connection string
- `SESSION_SECRET`: Session encryption key
- `REPL_ID`: Replit environment identifier
- `ISSUER_URL`: OpenID Connect issuer URL

### Database Management
- **Schema Changes**: Managed through Drizzle migrations
- **Push Command**: `npm run db:push` applies schema changes
- **Type Safety**: Automatic TypeScript type generation from schema