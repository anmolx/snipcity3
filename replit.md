# Overview

SnapCity is a civic issue reporting application that enables citizens to report, track, and manage infrastructure problems in their communities. The platform provides a comprehensive solution for documenting civic issues like potholes, broken streetlights, waste management problems, and drainage issues through photo uploads, GPS location tracking, and real-time status monitoring. The application serves both regular citizens who can report issues and administrative users who can manage and resolve reported problems.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client-side application is built using React with TypeScript, utilizing a component-based architecture. The UI is constructed with shadcn/ui components providing a consistent design system based on Radix UI primitives. The application uses Wouter for lightweight client-side routing and TanStack Query for efficient server state management and caching. The frontend follows a page-based structure with dedicated routes for home, issue reporting, map view, gallery, and admin functionality.

## Backend Architecture
The server is built on Express.js with TypeScript, following a RESTful API design pattern. The application uses a modular structure with separate concerns for routing, storage, and database operations. The server implements middleware for logging, error handling, and request processing. File upload functionality is handled through Multer middleware with validation for image file types and size restrictions.

## Database Layer
The application uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations. The database connection is established through Neon's serverless PostgreSQL service. The schema defines four main entities: users, issues, comments, and issue updates, with proper relationships and constraints. Database migrations are managed through Drizzle Kit.

## Data Models
- **Users**: Stores user information with role-based access (user, admin, authority)
- **Issues**: Contains civic issue reports with location data, status tracking, and upvoting functionality
- **Comments**: Enables communication on issues with official/unofficial designation
- **Issue Updates**: Tracks status changes and maintains audit trail

## Authentication & Authorization
The application implements role-based access control with different permission levels for regular users, administrators, and authority figures. Session management is handled through PostgreSQL session storage.

## File Management
Image uploads are processed through Multer with file type validation (JPEG, JPG, PNG, GIF) and size limitations (10MB). Uploaded files are stored locally in an uploads directory.

## Build & Development
The application uses Vite for fast development and optimized production builds. The build process separates client and server bundles, with the client built for static serving and the server bundled with esbuild for Node.js deployment. TypeScript compilation ensures type safety across the entire application stack.

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting for production database needs
- **Drizzle ORM**: Type-safe database query builder and migration management

## UI & Styling
- **Radix UI**: Accessible component primitives for building the user interface
- **Tailwind CSS**: Utility-first CSS framework for rapid styling
- **shadcn/ui**: Pre-built component library based on Radix UI and Tailwind CSS

## State Management & Data Fetching
- **TanStack Query**: Server state management, caching, and synchronization
- **React Hook Form**: Form state management with validation support
- **Zod**: Runtime type validation and schema definition

## File Processing
- **Multer**: Express middleware for handling multipart/form-data file uploads

## Development Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Static type checking and enhanced development experience
- **ESBuild**: Fast JavaScript bundler for server-side code