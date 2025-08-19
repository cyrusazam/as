# Vocal AI Publisher

## Overview

Vocal AI Publisher is a full-stack web application designed to automate content creation and publishing workflows. The application leverages AI to discover trending topics, generate high-quality articles, and provide analytics for content performance. Built with a modern TypeScript stack, it features a React frontend with Tailwind CSS styling and an Express.js backend with PostgreSQL database integration.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing with protected routes based on authentication status
- **State Management**: TanStack Query for server state management and caching
- **UI Framework**: Radix UI components with Tailwind CSS for styling, following the shadcn/ui design system
- **Layout**: Fixed sidebar navigation with main content area for authenticated users, landing page for unauthenticated users

### Backend Architecture
- **Framework**: Express.js with TypeScript running on Node.js
- **API Design**: RESTful API with organized route handlers for authentication, articles, topics, analytics, and settings
- **Middleware**: Custom logging middleware for API requests, error handling middleware, and session management
- **Development**: Hot reload with Vite integration in development mode

### Database Architecture
- **ORM**: Drizzle ORM with PostgreSQL dialect for type-safe database operations
- **Schema**: Centralized schema definitions in shared directory with Zod validation
- **Tables**: Users, articles, topics, user settings, and sessions for authentication
- **Migrations**: Database schema changes managed through Drizzle migrations

### Authentication System
- **Provider**: Replit OIDC authentication with Passport.js strategy
- **Session Management**: Express sessions stored in PostgreSQL with connect-pg-simple
- **Security**: HTTP-only cookies with secure flags, session expiration, and CSRF protection

### AI Integration
- **Provider**: OpenAI GPT-4o for article generation and DALL-E for image creation
- **Flexibility**: Support for user-provided API keys or system-wide configuration
- **Content Generation**: Structured prompts for different article styles, lengths, and audiences with SEO optimization

## External Dependencies

### Core Services
- **Database**: PostgreSQL via Neon Database serverless connection
- **Authentication**: Replit OIDC service for user authentication
- **AI Services**: OpenAI API for content generation (GPT-4o) and image generation (DALL-E)

### Development Tools
- **Build System**: Vite for frontend bundling and development server
- **TypeScript**: Full type safety across frontend, backend, and shared code
- **Code Quality**: ESBuild for production builds, TypeScript compiler for type checking

### UI and Styling
- **Component Library**: Radix UI primitives for accessible, unstyled components
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **Icons**: Lucide React for consistent iconography
- **Fonts**: Google Fonts integration (Inter, DM Sans, Fira Code, Geist Mono)

### Data Management
- **Query Client**: TanStack Query for server state synchronization and caching
- **Form Handling**: React Hook Form with Hookform Resolvers for form validation
- **Date Handling**: date-fns for date manipulation and formatting
- **Validation**: Zod schemas for runtime type validation and Drizzle Zod integration