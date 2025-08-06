# DreamHnF - Hunting & Fishing Marketplace

## Overview

DreamHnF is a comprehensive outdoor adventure marketplace that connects hunters, anglers, and outdoor enthusiasts with guided experiences and resource providers. The platform serves as a technology-driven booking ecosystem with integrated mapping, payment processing, and community features.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development practices
- **Styling**: Tailwind CSS with custom hunter orange branding and nature-themed color palette
- **UI Components**: Radix UI with shadcn/ui for consistent, accessible component library
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture  
- **Runtime**: Node.js with Express.js server framework
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Authentication**: Multi-provider authentication system supporting local, Google, Facebook, and Instagram login
- **Storage**: In-memory storage fallback with database migration path prepared

### Map Integration
- **Primary**: Google Maps JavaScript API with Places library for location services
- **Features**: Interactive listing markers, autocomplete search, location selection for hosts
- **Fallback**: Graceful degradation when API key is unavailable

## Key Components

### User Management System
- **Dual Role Architecture**: Separate host and guest user types with different permissions
- **Host Onboarding**: Dedicated registration flow at `/become-host` with automatic dashboard access
- **Registration Flow**: Streamlined onboarding with optional host upgrade path via `/api/auth/become-host`
- **Authentication**: Session-based auth with role-based redirects (hosts → `/host-dashboard`, guests → `/dashboard`)
- **Profile Management**: User profiles with ratings, reviews, and bio information
- **Host Dashboard Access**: Automatic redirect to comprehensive dashboard upon host registration

### Listing Management
- **Multi-Category Support**: Hunting, fishing, bird hunting, small game, and photography experiences
- **Flexible Pricing**: Both per-guest and flat-rate pricing models supported
- **Rich Content**: Image galleries, amenity lists, available game types, and host services
- **Location Services**: Precise GPS coordinates with Google Maps integration
- **Availability Management**: Seasonal availability, blocked dates, and time slot systems

### Booking System
- **Dynamic Pricing**: Real-time calculation with add-ons and customizable options
- **Multi-Day Support**: Automatic detection and handling of multi-day experiences
- **Guest Management**: Flexible guest selection based on pricing model
- **Date Selection**: Calendar interface with availability checking

### Resource Provider Network
- **Three Business Categories**: 
  - Feed Stores (deer corn, protein pellets, hunting supplies)
  - Taxidermists (mounting services, specialty work)
  - Meat Processors (butchering, sausage, jerky production)
- **Service Management**: Pricing, hours, specialties, and service cataloging
- **Separate Dashboard**: Dedicated interface for business management

### Revenue Management
- **Platform Fee Structure**: 15% platform fee retained, 85% passed to hosts
- **Transparent Pricing**: 5% customer service fee clearly displayed
- **Payment Integration**: Stripe payment processing ready for implementation

## Data Flow

### Listing Discovery Flow
1. User searches by location, category, or date
2. System queries database with filtering and pagination
3. Results displayed with map integration showing precise locations
4. User can filter by price, amenities, and availability

### Booking Flow
1. User selects dates and guest count
2. System calculates pricing with add-ons and options
3. Revenue breakdown displayed transparently
4. Booking submitted to host for approval
5. Payment processing initiated upon approval

### Host Management Flow
1. Host creates listing with rich media and details
2. Location selected via interactive map
3. Pricing and availability configured
4. Listing goes live with featured options
5. Host manages bookings through dedicated dashboard

## External Dependencies

### Required APIs
- **Google Maps API**: Essential for location services, mapping, and address autocomplete
- **Stripe API**: Required for payment processing (configured but not fully implemented)

### Optional Integrations
- **Weather API**: Planned integration for location-based forecasts
- **Social Media APIs**: Google, Facebook, Instagram OAuth providers
- **Image Storage**: Planned integration for user-uploaded images

## Deployment Strategy

### Development Environment
- **Runtime**: Node.js 20
- **Database**: PostgreSQL 16 
- **Port Configuration**: Local development on port 5000
- **Hot Reload**: Vite HMR for rapid development cycles

### Production Deployment
- **Platform**: Configured for Replit autoscale deployment
- **Build Process**: TypeScript compilation and Vite production build
- **Database**: Neon PostgreSQL serverless for scalability
- **Static Assets**: Served from dist/public directory

### Environment Configuration
- **Required Variables**: VITE_GOOGLE_MAPS_API_KEY for map functionality
- **Optional Variables**: Stripe keys, social OAuth credentials, database URL
- **Fallback Handling**: Graceful degradation when optional services unavailable

## Host Dashboard System

### Comprehensive Management Features
- **Overview Tab**: Recent bookings summary and earnings at-a-glance
- **Listings Management**: Create, edit, activate/deactivate listings with real-time stats
- **Booking Calendar**: Complete booking history with guest details and status tracking
- **Earnings Dashboard**: Clean revenue display showing only host earnings (platform fee hidden)
- **Real-time Data**: All dashboard data updates automatically via API queries

### Host Registration Flow
1. User visits `/become-host` for dedicated host registration
2. Complete host-specific form with automatic `isHost: true` flag
3. Upon registration, automatic redirect to `/host-dashboard`
4. Existing users can upgrade via `/api/auth/become-host` endpoint
5. Role-based authentication ensures hosts only see their own data

### Security & Access Control
- Session-based authentication with role verification
- Host-specific API endpoints at `/api/host/*` with user ID validation
- Automatic earnings calculations with transparent platform fee structure
- Protected routes ensure hosts can only access their own listings and bookings

## Admin Dashboard System

### Complete Backend Administration Panel
- **Overview Statistics**: Real-time platform metrics including user counts, listings, bookings, and revenue tracking
- **User Management**: Complete user oversight with profile viewing, activity monitoring, and moderation controls
- **Content Management**: Video carousel management with upload, edit, and deletion capabilities
- **Listing Oversight**: Platform-wide listing monitoring with ability to remove inappropriate content
- **Booking Management**: Transaction monitoring and booking status tracking
- **Moderation Tools**: User banning/unbanning system with reason tracking and audit trail
- **Platform Settings**: Maintenance mode, registration controls, and fee configuration

### Admin Features
- **User Banning System**: Ban users with reason documentation and ability to restore access
- **Content Moderation**: Remove listings and manage all platform content
- **Statistics Dashboard**: 15% platform fee revenue tracking (hidden from hosts)
- **Video Management**: Full control over homepage carousel videos via integrated upload system
- **Access Control**: Admin-only routes with proper authentication and authorization

### Admin Access
- Admin dashboard available at `/admin-dashboard` 
- Admin user created: username "admin", email "admin@dreamhnf.com"
- Complete API endpoints for all administrative functions

## Deployment Readiness
- Host onboarding system complete with automatic dashboard access
- Role-based authentication ensures secure multi-tenant hosting
- All host dashboard features functional with real-time data integration
- Host registration flow optimized for immediate platform engagement
- Complete backend administration panel for owner platform control

## Changelog
- June 19, 2025. Initial setup
- June 19, 2025. Implemented comprehensive host dashboard with tabbed interface for listings, bookings, and earnings management
- June 19, 2025. Added host onboarding system with automatic dashboard access and role-based authentication
- June 19, 2025. Built complete backend administration panel for DreamHnF owner with user management, content control, and moderation capabilities

## User Preferences

Preferred communication style: Simple, everyday language.