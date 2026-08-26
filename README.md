# SafeLinked

SafeLinked is an accessible community-support platform designed to help older adults find nearby services, respond to heat and weather risks, discover safe exercise resources, and get clear step-by-step help. A companion worker portal visualises service coverage and local support gaps.

[Open the live portfolio](https://jesseyin917.github.io/safelinked/) · [Browse the senior experience](https://jesseyin917.github.io/safelinked/senior) · [Open the worker portal](https://jesseyin917.github.io/safelinked/worker)

> Portfolio-ready: the deployed site runs from bundled, read-only seed data and browser storage. It no longer requires the original Supabase project or a live cloud database.

## Product Tour

### Senior dashboard

The home experience uses calm, high-contrast cards, adjustable text sizes, weather-aware guidance, and direct access to the tasks older adults are most likely to need.

![SafeLinked senior dashboard](docs/images/senior-dashboard.png)

### Community service map

Visitors can explore **4,215 service locations across Victoria**, search by postcode, suburb, service, or address, filter by service type, and open directions for a selected result.

![SafeLinked community service map](docs/images/community-map.png)

### Senior-friendly exercise resources

Exercise cards combine video thumbnails, duration, plain-language descriptions, filters, and prominent safety notes. The same page also includes a searchable directory of Melbourne sports clubs.

![SafeLinked exercise resources](docs/images/exercise-resources.png)

### Community worker portal

The worker dashboard summarises service availability, highlights underserved areas, and links to service management, mapping, heat-map, and reporting workflows.

![SafeLinked worker dashboard](docs/images/worker-dashboard.png)

## Main Features

| Audience | Capability | What it demonstrates |
| --- | --- | --- |
| Older adults | Accessible dashboard | Responsive layouts, adjustable text size, high-contrast mode, simple navigation |
| Older adults | Community map | 4,215 bundled Victorian services, map clustering, search, filters, nearby discovery |
| Older adults | Heat-safe places | Air-conditioned place recommendations, comfort tags, distance estimates |
| Older adults | Weather and clothing advice | Weather-aware safety states with practical clothing guidance and graceful offline fallback |
| Older adults | Exercise and activities | Ten senior-friendly exercise resources plus 70 Melbourne sports clubs |
| Older adults | Personal tools | Emergency contacts and medication tracking saved locally in the browser |
| Older adults | Help assistant | Built-in task guidance that works without a cloud service; optional Gemini support in local development |
| Community workers | Operations portal | Service directory, maps, local service editing, coverage reports, and gap visualisation |

## Offline Portfolio Architecture

The original academic project used Supabase for authentication, database queries, and Edge Functions. That hosted backend is no longer required for this portfolio build.

The current version uses:

- a checked-in, browser-friendly data export generated from the original SQLite seed;
- a lightweight local query client that supports the existing read, filter, sort, insert, update, and delete flows;
- browser storage for portfolio-session edits such as contacts, medications, accessibility preferences, and worker changes;
- an offline walking-time estimate instead of the retired routing Edge Function;
- local help knowledge for common assistant questions, with Gemini remaining optional for local development only.

The historical `supabase/` migrations are preserved as implementation and data-modelling evidence, but they are not a runtime dependency.

## Tech Stack

- React 18 and TypeScript
- Vite and Tailwind CSS
- React Router
- Leaflet and React Leaflet
- Local JSON data and browser storage
- Node-based logic tests and GitHub Actions deployment

## Run Locally

No database, account, or environment variables are required.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. The senior experience starts at `/senior`, and the worker portal is available at `/worker`.

Optional integrations can be configured by copying `.env.example` to `.env`:

- `VITE_YOUTUBE_API_KEY` enables an optional live YouTube feed.
- `GEMINI_API_KEY` and `GEMINI_MODEL` enable broader AI answers during local development.

## Verify the Project

```bash
npm run test:logic
npm run typecheck
npm run lint
npm run build
```

To regenerate the bundled portfolio dataset from the checked-in SQLite source:

```bash
python3 scripts/export_portfolio_data.py
```

## Repository Guide

```text
src/
  components/        Shared UI and feature components
  contexts/          Portfolio user and accessibility state
  data/              Static project data
  layouts/           Senior and worker application shells
  lib/               Local data client, maps, weather, search, safety, and assistant logic
  pages/             Senior and worker routes
public/data/          Bundled service and transport datasets
docs/images/          Verified product screenshots used in this README
scripts/              Dataset export and deployment helpers
supabase/             Historical schema, migrations, and Edge Function source
tests/                Logic and offline-data regression tests
```

## Project Context

SafeLinked was created as a Monash FIT5120 team project. This repository presents the application as a reviewable portfolio artifact while preserving the collaborative nature of the work. Private team governance and handover materials are intentionally excluded from the public repository.
