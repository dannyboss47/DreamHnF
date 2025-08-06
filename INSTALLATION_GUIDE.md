# DreamHnF Installation Guide

## Prerequisites
- Node.js 18+ 
- npm or yarn package manager
- Google Maps API key (for map functionality)

## Quick Start

### 1. Project Setup
```bash
# Clone or download the project files
# Navigate to project directory
cd dreamhnf-marketplace

# Install dependencies
npm install
```

### 2. Environment Configuration
Create a `.env` file in the root directory:
```env
GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
```

To get a Google Maps API key:
1. Go to Google Cloud Console
2. Create a new project or select existing
3. Enable Maps JavaScript API
4. Create credentials (API key)
5. Restrict the key to your domain for security

### 3. Run Development Server
```bash
npm run dev
```
Access the application at `http://localhost:5000`

## Project Structure

```
dreamhnf-marketplace/
├── client/                    # Frontend React application
│   ├── src/
│   │   ├── components/        # Reusable components
│   │   │   ├── ui/           # Shadcn UI components
│   │   │   ├── booking-modal.tsx
│   │   │   ├── create-listing-modal.tsx
│   │   │   ├── listing-card.tsx
│   │   │   ├── listings-map.tsx
│   │   │   ├── navbar.tsx
│   │   │   └── video-carousel.tsx
│   │   ├── hooks/            # Custom React hooks
│   │   ├── lib/              # Utility functions
│   │   ├── pages/            # Application pages
│   │   │   ├── home.tsx
│   │   │   ├── listings.tsx
│   │   │   ├── listing-detail.tsx
│   │   │   ├── dashboard.tsx
│   │   │   ├── host-dashboard.tsx
│   │   │   ├── resources.tsx
│   │   │   ├── resource-provider-dashboard.tsx
│   │   │   └── auth.tsx
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   └── index.html
├── server/                    # Backend Express application
│   ├── index.ts              # Server entry point
│   ├── routes.ts             # API routes
│   ├── storage.ts            # Data storage layer
│   └── vite.ts               # Development server setup
├── shared/                    # Shared TypeScript types
│   └── schema.ts
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── vite.config.ts
└── components.json           # Shadcn configuration
```

## Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Key Features

### User Roles
- **Guests**: Browse and book hunting/fishing experiences
- **Hosts**: Create and manage outdoor experience listings
- **Resource Providers**: Manage feed stores, taxidermy, and meat processing businesses

### Navigation
- **Home**: Video carousel and featured listings
- **Browse Experiences**: All hunting/fishing listings with map
- **Feed, Clean, Stuff**: Resource provider directory
- **Become a Host**: Host registration and dashboard
- **Authentication**: Sign in/register

### Sample Data
The platform includes pre-populated sample data:
- 4 hunting/fishing experience listings
- 3 resource provider businesses
- Sample users, bookings, and reviews

## Customization

### Branding
The platform uses hunter orange (#FF4500) as the primary color. To customize:
1. Update CSS variables in `client/src/index.css`
2. Modify Tailwind config in `tailwind.config.ts`

### Adding New Features
1. Define new data models in `shared/schema.ts`
2. Add storage methods in `server/storage.ts`
3. Create API routes in `server/routes.ts`
4. Build frontend components in `client/src/components/`
5. Add new pages in `client/src/pages/`

### Database Integration
Currently uses in-memory storage. To add persistent database:
1. Install database driver (e.g., PostgreSQL, MySQL)
2. Replace storage implementation in `server/storage.ts`
3. Add database configuration to environment variables

## Deployment

### Production Build
```bash
npm run build
```

### Environment Variables for Production
```env
NODE_ENV=production
GOOGLE_MAPS_API_KEY=your_production_api_key
```

### Hosting Options
- **Vercel**: Automatic deployment from Git
- **Netlify**: Static site hosting with serverless functions
- **Railway**: Full-stack application hosting
- **Heroku**: Container-based deployment

## Troubleshooting

### Common Issues

1. **Maps not loading**
   - Verify Google Maps API key is set correctly
   - Check API key has Maps JavaScript API enabled
   - Ensure domain is authorized for the API key

2. **Dependencies not installing**
   - Clear npm cache: `npm cache clean --force`
   - Delete node_modules and reinstall: `rm -rf node_modules && npm install`

3. **Port already in use**
   - Change port in `vite.config.ts`
   - Kill existing process: `lsof -ti:5000 | xargs kill`

### Support
Check the project documentation and sample code for implementation details. All components are fully commented and include TypeScript types for development assistance.