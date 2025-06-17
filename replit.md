# Climb Vision - AI-Powered Climbing Route Analysis App

## Overview

Climb Vision is a full-stack web application that uses AI to analyze climbing routes from photos. The app allows users to capture or upload images of climbing routes and receive detailed analysis including hold identification, difficulty grading, technique recommendations, and beta sequences. It combines modern web technologies with AI capabilities to create a comprehensive climbing companion app.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state and local React state
- **UI Framework**: Tailwind CSS with shadcn/ui components
- **Build Tool**: Vite for fast development and optimized builds
- **Authentication**: Firebase Google OAuth integration
- **Camera Integration**: React Webcam for route photo capture
- **Map Integration**: React Leaflet for climbing location mapping

### Backend Architecture
- **Runtime**: Node.js with Express server
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM
- **Database Provider**: Neon serverless PostgreSQL
- **Authentication**: JWT tokens with Firebase integration
- **AI Integration**: OpenAI GPT-4o for route analysis and climbing advice
- **Email Service**: Nodemailer with Gmail SMTP

### Deployment Strategy
- **Platform**: Replit with autoscale deployment
- **Build Process**: Vite builds frontend to `dist/public`, esbuild bundles server
- **Environment**: Production and development configurations
- **Port Configuration**: Server runs on port 5000, mapped to external port 80

## Key Components

### Authentication System
- **Google OAuth**: Firebase-based Google sign-in integration
- **JWT Authentication**: Server-side token verification and user session management
- **Guest Mode**: Allows limited functionality without account creation
- **Email Verification**: User registration with email confirmation flow
- **Password Reset**: Secure password reset with token-based verification

### AI Route Analysis
- **Image Processing**: OpenAI Vision API for climbing hold detection and route analysis
- **Route Grading**: Automatic difficulty assessment using climbing grade systems
- **Beta Generation**: AI-generated climbing sequences and technique recommendations
- **Q&A System**: ClimbBot AI assistant for climbing advice and technique guidance

### Database Schema
- **Users Table**: Complete user profiles with climbing preferences and location data
- **Routes Table**: Saved climbing routes with analysis data and user associations
- **Ratings Table**: User ratings and reviews for climbing routes
- **Sessions Table**: Climbing session tracking and progress monitoring
- **Goals Table**: User-defined climbing goals and achievement tracking

### Map and Location Features
- **Interactive Maps**: React Leaflet integration for climbing location discovery
- **Location Search**: User location-based route recommendations
- **Route Discovery**: Integration with climbing location databases
- **Dream Routes**: User wishlist functionality for desired climbing destinations

## Data Flow

1. **Route Analysis Flow**:
   - User captures/uploads climbing route image
   - Frontend sends base64 image to `/api/analyze` endpoint
   - Server forwards to OpenAI Vision API for analysis
   - AI returns hold positions, difficulty assessment, and technique recommendations
   - Analysis displayed to user with interactive visualization
   - User can save analyzed route to personal library

2. **Authentication Flow**:
   - User initiates Google OAuth through Firebase
   - Firebase returns user credentials
   - Frontend sends credentials to `/api/auth/google` endpoint
   - Server validates with Firebase and creates/updates user record
   - JWT token issued and stored in localStorage
   - Subsequent requests include Authorization header

3. **Location and Discovery Flow**:
   - User location detected or manually entered
   - Frontend queries climbing location APIs
   - Results filtered by user preferences (difficulty, type, distance)
   - Interactive map displays nearby climbing areas
   - Users can save routes to dream list

## External Dependencies

### AI and Analytics
- **OpenAI API**: GPT-4o model for route analysis and climbing advice
- **Firebase**: Google authentication and user management
- **Google Maps API**: (Optional) Enhanced location services

### Database and Infrastructure
- **Neon Database**: Serverless PostgreSQL hosting
- **Drizzle ORM**: Type-safe database operations and migrations
- **JWT**: Secure token-based authentication

### Email and Communication
- **Nodemailer**: Email service for verification and notifications
- **Gmail SMTP**: Email delivery service

### UI and Visualization
- **shadcn/ui**: Pre-built React component library
- **Leaflet**: Interactive mapping functionality
- **Konva**: Canvas-based route visualization
- **Tailwind CSS**: Utility-first styling framework

## Deployment Strategy

### Development Environment
- Uses Vite dev server with hot module replacement
- PostgreSQL module enabled in Replit
- Environment variables loaded from Replit Secrets
- Real-time error overlay for debugging

### Production Build
- Frontend: Vite builds optimized bundle to `dist/public`
- Backend: esbuild bundles server code to `dist/index.js`
- Assets served statically from built directory
- Database migrations applied via Drizzle

### Environment Configuration
- Firebase credentials via Replit Secrets (VITE_FIREBASE_*)
- Database URL for Neon PostgreSQL connection
- JWT secret for token signing
- OpenAI API key for AI functionality
- Email credentials for SMTP service

## Recent Changes
- **June 15, 2025**: Smart map centering and location filtering
  - Implemented intelligent map centering that uses user location when available, defaults to NYC otherwise
  - Added smart zoom levels: close zoom (10) for user location, wide zoom (4) for default view
  - Integrated distance-based filtering showing climbing areas within 100km when user location is provided
  - Enhanced user location marker with contextual information about nearby climbing areas
  - Improved map responsiveness with automatic center and zoom updates when location changes

- **June 15, 2025**: Fixed React key warnings and updated gym coordinates
  - Resolved all duplicate ID issues causing React key warnings by renumbering all 76 location entries
  - Updated all 20 Wisconsin climbing gym coordinates with authentic geographic data
  - Enhanced gym descriptions with detailed facility information and accurate addresses
  - Maintained distinct visual markers for outdoor locations vs indoor climbing gyms
  - Ensured all map markers now display with proper unique identifiers
  
- **June 13, 2025**: Complete map system overhaul with 58 climbing locations
  - Removed all existing markers and rebuilt clean map infrastructure
  - Added 50 authentic Wisconsin outdoor climbing routes with exact GPS coordinates
  - Added 8 climbing gyms across Wisconsin with distinct markers
  - Implemented different icon types: outdoor routes, bouldering, and gym markers
  - Enhanced search with autocomplete dropdown functionality
  - Added gym filter option to route type filters
  - Updated MapView.tsx with distinct gym icons for better visual differentiation on map

## Changelog
- June 13, 2025. Initial setup

## User Preferences

Preferred communication style: Simple, everyday language.