# EcoTrack

**A mobile-first waste reporting and collection management system that uses geolocation.**

Residents report uncollected waste with a photo and an exact map position. An administrator reviews each report and assigns a collector. The collector navigates to the spot and completes the job with a proof photo taken on site. The resident follows every step and is notified at each one.

**Live app:** https://ecotrack-waste.vercel.app

Final-year project · Oyetunji Marvelous Feranmi · Computer Science department, Ladoke Akintola University of Technology · 2026 · Supervisor: Prof. Olabiyisi

## Contents

1. [The problem](#the-problem)
2. [Objectives](#objectives)
3. [Features by role](#features-by-role)
4. [Report workflow](#report-workflow)
5. [Architecture](#architecture)
6. [Tech stack](#tech-stack)
7. [Project structure](#project-structure)
8. [Database](#database)
9. [Security](#security)
10. [Getting started](#getting-started)
11. [Deployment](#deployment)
12. [Testing](#testing)
13. [Design and accessibility](#design-and-accessibility)
14. [Known limitations](#known-limitations)
15. [Future work](#future-work)
16. [Credits](#credits)

## Screenshots

| Admin Dashboard | Admin Map | Collector Jobs | Login |
|---|---|---|---|
| <img src="docs/screenshots/Admin dashboard.jpg" width="170" alt="Admin Dashboard"> | <img src="docs/screenshots/Admin map.jpg" width="170" alt="Admin Map"> | <img src="docs/screenshots/Collector jobs.jpg" width="170" alt="Collector Jobs"> | <img src="docs/screenshots/Login.jpg" width="170" alt="Login"> |

| Profile | Report Flow | Report Sheet | Resident Home |
|---|---|---|---|
| <img src="docs/screenshots/Profile.jpg" width="170" alt="Profile"> | <img src="docs/screenshots/Report flow.jpg" width="170" alt="Report Flow"> | <img src="docs/screenshots/Report sheet.jpg" width="170" alt="Report Sheet"> | <img src="docs/screenshots/Resident home.jpg" width="170" alt="Resident Home"> |


## The problem

Reporting uncollected waste is usually informal: a phone call, a message, a vague description of where it is. The resident never learns whether anyone saw it, and the authority has no record of what is piling up where.

EcoTrack replaces that with a precise, auditable workflow. Every report carries a photo and GPS position, every status change is recorded with a time, and collection has to be proven.

## Objectives

1. Capture waste reports with a photo and a precise, adjustable map location.
2. Route each report through review, assignment and collection, with status rules enforced by the database.
3. Verify collection with a proof photo and a location check.
4. Keep residents informed through stored notifications, live tracking and a status timeline.
5. Give administrators maps, analytics and exports to plan collection.

## Features by role

**Residents**
- Sign up with name, email, phone (country code picker) and a password strength check
- Report in four steps: photo, place, details, review
- Best-of-many GPS reading with an accuracy circle, a draggable pin and a satellite view
- Street or landmark field, required when the geocoder finds only a town
- Duplicate warning when an open report exists within 50 m
- Preferred collection date and time slot (a request, not a booking)
- Live tracking card, status timeline, and before/after photos
- Cancel with a reason until a collector is assigned, and rate completed collections
- Nearby map of other reports, with approximate positions and no personal data
- Eco points, community totals, notifications, and a profile with photo, email, phone and password editing

**Collectors**
- Jobs ordered urgent first, then nearest, with distance to each
- Accept or decline a job, with a reason when declining
- Turn-by-turn directions through a Google Maps link
- Start a job, and complete it with a proof photo taken within 100 m of the spot
- Job details with a route line, a clustered map, and personal statistics
- A banner that explains how to switch location on when it is off

**Administrators**
- Dashboard with a needs-attention list, collector performance, and analytics (waste-type donut, reports-over-time line)
- Report triage with search and filters, and a bottom sheet to approve, reject with a reason, assign, reassign (including started jobs), call the reporter, or navigate
- Clustered map with a hotspot heatmap
- User management for roles, phones and photos
- CSV export

**Everyone**
- Installable progressive web app with an animated opening
- Notifications stored in the database, with a bell and an unread count
- Responsive layouts (admin screens widen on laptops), labelled controls, large touch targets, reduced-motion support, and a recovery screen if something fails

### Permissions at a glance

| Capability | Resident | Collector | Admin |
|---|---|---|---|
| Submit a report | Yes | - | - |
| See own reports | Yes | - | Yes |
| See reports assigned to them | - | Yes | Yes |
| See all reports | - | - | Yes |
| Cancel before assignment | Yes | - | - |
| Approve or reject | - | - | Yes |
| Assign or reassign | - | - | Yes |
| Accept or decline a job | - | Yes | - |
| Start or complete a job | - | Yes | - |
| Rate a collection | Yes | - | - |
| Manage users and export CSV | - | - | Yes |

## Report workflow

```mermaid
stateDiagram-v2
    [*] --> pending: Resident submits
    pending --> approved: Admin approves
    pending --> rejected: Admin rejects with reason
    pending --> cancelled: Resident cancels with reason
    approved --> assigned: Admin assigns a collector
    approved --> rejected: Admin rejects with reason
    approved --> cancelled: Resident cancels with reason
    assigned --> approved: Collector declines or admin unassigns
    assigned --> in_progress: Collector starts after accepting
    in_progress --> assigned: Admin reassigns
    in_progress --> collected: Collector completes with proof
    collected --> [*]
    rejected --> [*]
    cancelled --> [*]
```

| Status | Resident sees | Changed by |
|---|---|---|
| `pending` | Received | Created by the resident |
| `approved` | Approved | Admin |
| `assigned` | Collector assigned | Admin, then Accept or Decline by the collector |
| `in_progress` | Being attended to | Collector |
| `collected` | Completed | Collector, with a proof photo |
| `rejected` | Rejected | Admin, with a reason |
| `cancelled` | Cancelled | Resident, with a reason, before assignment |

These rules live in PostgreSQL triggers, so they hold even if someone calls the API directly. See [docs/DATABASE.md](docs/DATABASE.md).

## Architecture

EcoTrack is a single-page web app installed as a PWA. There is no custom server. Supabase provides authentication, the database, file storage and realtime updates, and the rules sit inside the database.

```mermaid
flowchart LR
    subgraph Client["Phone or browser (PWA)"]
        UI["React app<br/>Resident, Collector, Admin"]
        SW["Manifest and service worker"]
    end
    subgraph Supabase
        AUTH["Auth (JWT sessions)"]
        DB[("PostgreSQL<br/>RLS, triggers, functions")]
        STO["Storage<br/>waste-photos"]
        RT["Realtime"]
    end
    UI -->|sign in| AUTH
    UI -->|queries and RPC| DB
    UI -->|photos| STO
    DB --> RT --> UI
    UI --> TILES["CARTO map tiles<br/>OpenStreetMap data"]
    UI --> GEO["Nominatim, then BigDataCloud<br/>reverse geocoding"]
    GH["GitHub"] --> V["Vercel build and hosting"] --> UI
    GA["GitHub Actions<br/>keep-alive ping"] --> DB
```

More detail, including the geolocation and photo pipelines: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Tech stack

| Layer | Technology | Notes |
|---|---|---|
| Front end | React 18, Vite 5 | Component-based single-page app |
| Styling | Tailwind CSS 4, custom design tokens | Plus Jakarta Sans and Inter |
| Maps | Leaflet, React Leaflet | CARTO Voyager tiles from OpenStreetMap data |
| Icons | Lucide | One icon family |
| Backend | Supabase | Auth, PostgreSQL, Storage, Realtime |
| Geocoding | Nominatim, with BigDataCloud as a fallback | Results cached |
| Hosting | Vercel | Deploys on every push to `main` |
| Automation | GitHub Actions | Keep-alive ping every 3 days |
| PWA | Web app manifest, service worker | Installable on Android and iOS |

## Project structure

```
.
├── .github/workflows/keepalive.yml   keeps the free Supabase project awake
├── docs/                             architecture, database, security, testing
├── public/                           manifest, service worker, icons
├── supabase/                         numbered SQL scripts
├── src/
│   ├── main.jsx, App.jsx             entry point, app shell and role-based tabs
│   ├── index.css                     design tokens and shared styles
│   ├── supabaseClient.js
│   ├── Auth.jsx, AuthHero.jsx, Intro.jsx, ResetPassword.jsx
│   ├── Citizen.jsx, ReportForm.jsx, Schedule.jsx, NearbyMap.jsx, Track.jsx, HomeMap.jsx
│   ├── Collector.jsx, CollectorMap.jsx, TaskDetail.jsx, JobActions.jsx
│   ├── Admin.jsx, AdminMap.jsx, ReportSheet.jsx, Analytics.jsx, Users.jsx
│   ├── Profile.jsx, Notifications.jsx, Bell.jsx, Toaster.jsx, InstallBanner.jsx
│   ├── ui.jsx, Skeleton.jsx, FullMap.jsx, MapUI.jsx, MapTiles.jsx, ClusterLayer.jsx
│   ├── LocationPicker.jsx, LocateControl.jsx, LocationBanner.jsx
│   └── geo.js, address.js, priority.js, schedule.js, phone.js, time.js, compressImage.js, exportCsv.js
├── index.html, package.json, vite.config.js
```

## Database

Three tables: `profiles`, `reports` and `notifications`. Row Level Security is enabled on all of them. Status transitions, timestamps, priority and notifications are produced by triggers and functions.

Full schema, diagram and policy list: [docs/DATABASE.md](docs/DATABASE.md).

## Security

- Row Level Security on every table: residents reach only their own reports, collectors only their assigned jobs, and admins have managed access.
- Status rules are enforced in the database, not in the interface.
- Notifications can be created only by database triggers, never from the app.
- Only the publishable key is used in the browser. No secret or service-role key is in the code.
- Signed-out visitors cannot call the database functions.

Details and known gaps: [docs/SECURITY.md](docs/SECURITY.md).

User-facing pages: [Privacy Policy](public/privacy.html) and [Terms of Use](public/terms.html), served at `/privacy.html` and `/terms.html`.

## Getting started

**Prerequisites:** Node.js 18 or later, and a free [Supabase](https://supabase.com) account. A CARTO basemap key and a BigDataCloud key are optional.

```bash
git clone https://github.com/<marveloyetunji>/<ecotrackapp>.git
cd <ecotrackapp>
npm install
```

**1. Create the database.** In a new Supabase project, open SQL Editor and run the files in `supabase/` in order, from `01_schema.sql` to `06_reassign_feedback_hardening.sql`. See [supabase/README.md](supabase/README.md).

**2. Point the app at your project.** Replace the project URL in `src/supabaseClient.js`, then create a `.env` file:

```
VITE_SUPABASE_ANON_KEY=your-publishable-key
VITE_BIGDATACLOUD_KEY=optional
VITE_CARTO_KEY=optional
```

| Variable | Required | Purpose |
|---|---|---|
| `VITE_SUPABASE_ANON_KEY` | Yes | The Supabase **publishable** key. Never use the secret or service-role key |
| `VITE_BIGDATACLOUD_KEY` | No | Fallback geocoder. Works without a key |
| `VITE_CARTO_KEY` | No | CARTO basemap. Falls back to OpenStreetMap tiles |

**3. Configure Supabase Auth.** Under Authentication, set the Site URL to your deployed address, and decide whether email confirmation is required.

**4. Create the first admin.** Sign up in the app, then run:

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'you@example.com');
```

Other collectors and admins are promoted from the Users screen.

**5. Run it.**

```bash
npm run dev      # http://localhost:5173
npm run build    # production build
```

Browsers allow location access only on `localhost` and HTTPS pages.

## Deployment

1. Import the repository into [Vercel](https://vercel.com). The Vite preset is detected automatically.
2. Add the environment variables from the table above.
3. Every push to `main` redeploys.
4. **Keep-alive:** free Supabase projects pause after a week without activity. Add a repository secret named `SUPABASE_ANON_KEY` and edit the project URL in `.github/workflows/keepalive.yml`. The workflow pings the database every three days.

## Testing

The project is tested manually against a written plan of about 40 cases covering authentication, the three roles, security rules and installation. There is no automated test suite yet. The plan and its results table are in [docs/TESTING.md](docs/TESTING.md).

## Design and accessibility

- A single visual identity: forest green for brand moments, a stronger green for actions, mint for accents and warm neutrals for surfaces.
- One shell on every role: a header, a scrolling content area and a bottom bar. Map screens fill the content area exactly, so they cannot overlap anything.
- Built with accessibility in mind: labelled form fields, 48 px controls, visible focus, announced notification counts and reduced-motion support. It has not had a formal accessibility audit.

## Known limitations

- Photos are stored in a public bucket, so anyone with a photo link can open it.
- The 100 m completion check runs in the app, not on the server.
- Notifications appear only while the app is open. There are no push notifications.
- Phone numbers are checked for format, not verified.
- Email confirmation is off in the demo, so fake addresses can register.
- Navigation uses in-app tabs without a router, so the browser back button leaves the app.
- Address quality depends on OpenStreetMap coverage. The pin coordinates are exact, and the address is only a label.
- The free Supabase plan has no automatic backups.
- Nominatim is free for light use only. A busy deployment needs a paid geocoder.
- There is no automated test suite.

## Future work

- Web push notifications
- A server-side location check using an edge function
- Private photo storage with signed URLs
- Route optimisation and a collector rota
- A native wrapper with Capacitor or a trusted web activity
- Automated tests with Vitest and Playwright
- English, Pidgin and Yoruba interface languages
- PostGIS for spatial queries

## Credits

Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors. Basemap tiles © [CARTO](https://carto.com/attribution/). Built with [React](https://react.dev), [Vite](https://vitejs.dev), [Tailwind CSS](https://tailwindcss.com), [Leaflet](https://leafletjs.com), [Lucide](https://lucide.dev) and [Supabase](https://supabase.com). Reverse geocoding by Nominatim and BigDataCloud.
