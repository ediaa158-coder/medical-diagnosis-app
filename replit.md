# طبيبك - Medical Symptom Diagnosis Platform

## Overview

This is an Arabic-language medical symptom diagnosis application that allows users to describe their symptoms and receive AI-powered analysis with potential conditions, recommended medical specialties, and nearby doctors. The platform includes a public-facing symptom analysis interface and an admin dashboard for managing doctor records.

## روابط المشروع (Project Links)

📱 **رابط المستخدمين** (Public):
```
https://doctorai100.replit.app/
```

🔐 **رابط الأدمن** (Admin - Secret):
```
https://doctorai100.replit.app/admin
```

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Routing**: Wouter (lightweight alternative to React Router)
- **State Management**: TanStack React Query for server state
- **UI Components**: shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with custom medical-themed color scheme (teal/blue primary colors)
- **Build Tool**: Vite with React plugin
- **Language**: Arabic (RTL layout with Cairo font)

### Backend Architecture
- **Framework**: Express.js 5 with TypeScript
- **API Structure**: RESTful endpoints under `/api` prefix
- **AI Integration**: OpenAI API via Replit AI Integrations for symptom analysis
- **Server-Side Rendering**: Vite dev server middleware in development, static file serving in production

### Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts` - contains users, doctors, conversations, and messages tables
- **Validation**: Zod schemas generated via drizzle-zod
- **Current Storage**: In-memory storage (`MemStorage` class) with sample doctor data, ready for PostgreSQL migration

### Key Features
1. **Symptom Analysis**: Users input symptoms in Arabic, AI returns possible conditions with severity levels, recommended specialties, and urgency assessment
2. **Doctor Search**: Haversine formula calculates distance to find nearest doctors by specialty
3. **Admin Dashboard**: CRUD operations for doctor management with specialty filtering
4. **Geolocation**: Browser geolocation API integration for location-based doctor recommendations

### API Endpoints
- `POST /api/analyze-symptoms` - AI-powered symptom analysis
- `GET /api/doctors` - List all doctors
- `POST /api/doctors` - Create doctor (admin)
- `PUT /api/doctors/:id` - Update doctor (admin)
- `DELETE /api/doctors/:id` - Delete doctor (admin)

### Replit Integrations
The project includes pre-built integrations for:
- **Audio**: Voice recording, playback, and speech-to-text/text-to-speech capabilities
- **Chat**: Conversation management with message persistence
- **Image**: AI image generation using gpt-image-1 model
- **Batch**: Rate-limited batch processing utilities

## External Dependencies

### AI Services
- **OpenAI API**: Accessed via Replit AI Integrations (environment variables `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL`)
- Model used: gpt-4o-mini for symptom analysis

### Database
- **PostgreSQL**: Required for production (configure via `DATABASE_URL` environment variable)
- **Drizzle Kit**: Database migrations stored in `/migrations` directory

### Third-Party Libraries
- **connect-pg-simple**: PostgreSQL session store
- **date-fns**: Date formatting utilities
- **lucide-react**: Icon library
- **react-day-picker**: Calendar component
- **vaul**: Drawer component
- **embla-carousel-react**: Carousel functionality

### Development Tools
- **tsx**: TypeScript execution for Node.js
- **esbuild**: Production bundling for server code
- **ffmpeg**: Audio format conversion (WebM to WAV) for voice features