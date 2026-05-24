# SafeLinked

SafeLinked is a Monash FIT5120 team project for helping older adults find community support services and helping community workers understand service availability and local support gaps.

This repository is prepared as a portfolio version of the group project. It keeps the application code, setup notes, and a concise project overview in one place for interview review.

## Project Context

SafeLinked focuses on older adults who may need clearer access to nearby services, weather-aware safety guidance, exercise resources, and simple in-app help. The project also includes a worker portal for reviewing service coverage, service status, reports, and underserved areas.

The supporting Google Drive project portfolio provided by the team includes:

- Monash University use materials
- Handover documents
- Onboarding project resources
- Team information
- Handover checklist and sign-off document
- Team photos

## Core Features

- Senior dashboard with daily weather, heat advisory, accessibility text-size controls, and quick access to key actions
- Community service map for finding nearby health, food, housing, transport, library, and support services
- Heat-safe and air-conditioned indoor place discovery for hot weather
- Clothing advice based on current temperature and weather conditions
- Exercise resources with senior-friendly safety guidance and video support
- Entertainment area with YouTube feed support and a fallback runner game
- Medication and emergency contact management
- AI help assistant with structured, simple guidance for older adults
- Worker portal for service directory browsing, service management, reports, maps, and underserved-area heatmaps

## Tech Stack

- React 18
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Supabase client, migrations, and Edge Functions
- Leaflet and React Leaflet for maps
- Gemini API integration through a Supabase Edge Function
- YouTube Data API integration for optional video feeds

## Repository Structure

```text
src/
  components/        Shared UI and feature components
  contexts/          Auth and accessibility state
  data/              Static project data
  layouts/           Senior and worker app shells
  lib/               Feature logic, API clients, weather, maps, AI assistant
  pages/             Senior and worker route pages
  types/             Shared TypeScript interfaces
supabase/
  functions/         Edge Functions
  migrations/        Database schema and seed data
tests/               Logic tests
public/              Static data and media assets
```

## Getting Started

Install dependencies:

```bash
npm install
```

Create a local environment file:

```bash
cp .env.example .env
```

Fill in the Supabase values:

```text
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

Optional integrations:

- `VITE_YOUTUBE_API_KEY` enables the YouTube feed.
- `GEMINI_API_KEY` and `GEMINI_MODEL` are used by the Supabase AI assistant Edge Function.

Run the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Run checks:

```bash
npm run typecheck
npm run lint
npm run test:logic
```

## Portfolio Notes

This is a team-built academic project. For interviews, present it as a collaborative product and discuss individual contributions separately, such as features implemented, data work, UI improvements, testing, deployment, or handover documentation.

The repository includes code and technical context only. Private team governance artifacts remain in the linked project portfolio rather than being copied into the public repository.
