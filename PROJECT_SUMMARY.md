# DreamHnF - Hunting & Fishing Marketplace

## Project Overview
A dynamic marketplace platform for outdoor adventure experiences, connecting hunters, anglers, and outdoor enthusiasts with unique guided trips through an intuitive, technology-driven booking ecosystem.

## Key Features Implemented

### 1. Core Platform
- **React + TypeScript** frontend with Tailwind CSS
- **Express.js** backend with in-memory storage
- **Google Maps API** integration for location services
- **Responsive design** with hunter orange branding

### 2. Hunting & Fishing Experience Listings
- **12 Available Game Types**: Whitetail Deer, Elk, Wild Turkey, Duck, Dove, Quail, Wild Hog, Black Bear, Mule Deer, Antelope, Pheasant, Rabbit
- **12 Amenities**: Professional Guide, All Meals, Equipment Rental, Transportation, Lodging, Trophy Care, Cleaning Service, Taxidermy Referral, License Assistance, Insurance Coverage, Photo/Video Service, First Aid
- **12 Host Services**: Airport Pickup, Local Scouting, Safety Briefings, Equipment Maintenance, Weather Updates, Custom Itineraries, Emergency Support, Multi-day Planning, Group Coordination, Local Knowledge, Backup Plans, Post-hunt Services

### 3. User Management System
- **User registration and authentication**
- **Host and guest roles**
- **Profile management with ratings and reviews**
- **Dashboard for both hosts and guests**

### 4. Listing Management
- **Create, edit, and delete hunting/fishing listings**
- **Advanced filtering** by category, location, price, features
- **Image galleries and detailed descriptions**
- **Google Maps integration** with precise location marking
- **Host dashboard** with comprehensive analytics

### 5. Resource Provider System ("Feed, Clean, Stuff")
- **Three business categories**:
  - Feed Stores (deer corn, protein pellets, hunting supplies)
  - Taxidermists (full body mounts, shoulder mounts, European mounts)
  - Meat Processors (custom butchering, sausage making, jerky production)
- **Business registration system** for resource providers
- **Separate dashboard** for managing business listings
- **Services, pricing, and specialty categorization**

### 6. Booking System
- **Integrated booking modal** with date selection
- **Guest management and special requests**
- **Booking status tracking**
- **Host approval workflow**

### 7. Communication Features
- **Messaging system** between hosts and guests
- **Conversation management**
- **Real-time communication for trip coordination**

### 8. Review System
- **Post-trip reviews and ratings**
- **Host and guest rating system**
- **Review display on listings**

## Technical Architecture

### Frontend (React + TypeScript)
- **Component-based architecture** with reusable UI components
- **React Query** for state management and API calls
- **Wouter** for client-side routing
- **Tailwind CSS** with custom hunter orange theme
- **Responsive design** for mobile and desktop

### Backend (Express.js + TypeScript)
- **RESTful API** design
- **In-memory storage** with comprehensive data models
- **Session-based authentication**
- **Zod validation** for type safety
- **Modular route organization**

### Database Schema
```typescript
// Users: Authentication and profiles
// Listings: Hunting/fishing experiences
// Bookings: Trip reservations
// Reviews: User feedback system
// Messages: Communication between users
// ResourceProviders: Business listings
```

## File Structure
```
client/
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── ui/            # Shadcn UI components
│   │   ├── booking-modal.tsx
│   │   ├── create-listing-modal.tsx
│   │   ├── listing-card.tsx
│   │   ├── listings-map.tsx
│   │   ├── navbar.tsx
│   │   └── video-carousel.tsx
│   ├── pages/             # Application pages
│   │   ├── home.tsx
│   │   ├── listings.tsx
│   │   ├── listing-detail.tsx
│   │   ├── dashboard.tsx
│   │   ├── host-dashboard.tsx
│   │   ├── resources.tsx
│   │   ├── resource-provider-dashboard.tsx
│   │   └── auth.tsx
│   ├── hooks/             # Custom React hooks
│   ├── lib/               # Utility functions
│   └── App.tsx
server/
├── index.ts               # Server entry point
├── routes.ts              # API routes
├── storage.ts             # Data storage layer
└── vite.ts               # Development server
shared/
└── schema.ts             # Shared TypeScript types
```

## Key Components

### 1. Home Page with Video Carousel
- **Wildlife video carousel** featuring hunting and fishing footage
- **Featured listings showcase**
- **Category navigation** for quick filtering
- **Search functionality** with location and date filters

### 2. Listings Page with Map Integration
- **Google Maps integration** showing listing locations
- **Advanced filtering system** by category, price, location
- **Grid view** with detailed listing cards
- **Interactive map** with clickable markers

### 3. Host Dashboard
- **Comprehensive listing management**
- **Booking overview and management**
- **Analytics and statistics**
- **Revenue tracking**
- **Guest communication tools**

### 4. Resource Provider Dashboard
- **Business registration form** with category selection
- **Service and pricing management**
- **Operating hours configuration**
- **Specialty and feature selection**
- **Business analytics**

### 5. Enhanced Booking System
- **Date range selection**
- **Guest count management**
- **Special requests handling**
- **Price calculation**
- **Host approval workflow**

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Listings
- `GET /api/listings` - Get all listings with filters
- `GET /api/listings/:id` - Get specific listing
- `POST /api/listings` - Create new listing
- `PATCH /api/listings/:id` - Update listing
- `DELETE /api/listings/:id` - Delete listing

### Bookings
- `GET /api/bookings/guest/:guestId` - Get guest bookings
- `GET /api/bookings/host/:hostId` - Get host bookings
- `POST /api/bookings` - Create new booking
- `PATCH /api/bookings/:id` - Update booking status

### Resource Providers
- `GET /api/resource-providers` - Get all resource providers
- `GET /api/resource-providers/:id` - Get specific provider
- `POST /api/resource-providers` - Create new provider
- `PATCH /api/resource-providers/:id` - Update provider
- `DELETE /api/resource-providers/:id` - Delete provider

### Reviews & Messages
- `GET /api/reviews/listing/:listingId` - Get listing reviews
- `POST /api/reviews` - Create new review
- `GET /api/messages/conversations` - Get user conversations
- `GET /api/messages/:otherUserId` - Get messages with user
- `POST /api/messages` - Send new message

## Environment Variables Required
```env
GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

## Sample Data Included
- **4 hunting/fishing listings** with complete details
- **3 resource providers** (feed store, taxidermist, meat processor)
- **Sample users** with different roles
- **Demo bookings and reviews**

## Design Features
- **Hunter orange primary color** (#FF4500)
- **Wildlife-themed imagery** and icons
- **Mobile-responsive design**
- **Intuitive navigation** with clear calls-to-action
- **Professional business presentation**

## Future Enhancement Ready
- **Stripe payment integration** (partially implemented)
- **Advanced search with AI recommendations**
- **Mobile app development**
- **Social features** and trip sharing
- **Advanced analytics dashboard**
- **Multi-language support**

## Getting Started
1. Clone the repository
2. Install dependencies: `npm install`
3. Set up environment variables
4. Run development server: `npm run dev`
5. Access at `http://localhost:5000`

This platform provides a complete foundation for a hunting and fishing marketplace with room for extensive customization and feature expansion.