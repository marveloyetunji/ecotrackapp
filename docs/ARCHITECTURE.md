# Architecture

## Overview

EcoTrack is a **backend-as-a-service** application. The browser talks directly to Supabase for authentication, data, file storage and realtime updates. Business rules are enforced inside PostgreSQL with Row Level Security, triggers and functions, so no custom API server exists.

```mermaid
flowchart LR
    subgraph Client["Phone or browser (PWA)"]
        UI["React app"]
        SW["Manifest and service worker"]
    end
    subgraph Supabase
        AUTH["Auth"]
        DB[("PostgreSQL")]
        STO["Storage"]
        RT["Realtime"]
    end
    UI --> AUTH
    UI --> DB
    UI --> STO
    DB --> RT --> UI
    UI --> TILES["CARTO tiles"]
    UI --> GEO["Nominatim and BigDataCloud"]
```

## One report, end to end

```mermaid
sequenceDiagram
    actor R as Resident
    participant A as App
    participant DB as Supabase (RLS and triggers)
    actor Ad as Admin
    actor C as Collector
    R->>A: photo, place, details
    A->>DB: insert report
    DB-->>R: notification, report received
    DB-->>Ad: notification, new report
    Ad->>DB: approve, assign collector
    DB-->>C: notification, new job
    C->>DB: accept_job, then start
    C->>A: proof photo within 100 m
    A->>DB: status collected, proof_url
    DB-->>R: notification, completed
    R->>DB: rate_report
```

## The client

- **App shell.** `App.jsx` renders a header, a scrolling content area and a bottom bar. Which tabs appear depends on the signed-in role. Map screens switch the content area to full-bleed so a map fills it exactly.
- **Navigation.** Tabs are held in React state, with no router. This keeps the app small. The trade-off is that deep links and the browser back button do not work.
- **Data loading.** Each screen loads its rows with `supabase-js` and subscribes to `postgres_changes` on `reports` or `notifications`, reloading when something changes. Realtime relies on Row Level Security, so each client is sent only rows it may read.
- **Errors.** A top-level error boundary replaces a crashed screen with a Reload button. Screens that load data show an inline error with Try again.
- **Design system.** Tokens and shared classes live in `index.css`. Shared components are `ui.jsx` (status badges, segmented tabs) and `Skeleton.jsx` (loading and empty states).

## Geolocation

1. **Capture.** The report form watches GPS for up to 12 seconds, keeps the most accurate reading, and stops early once accuracy is 15 m or better. It then shows the accuracy and a map with a draggable pin.
2. **Reverse geocoding.** Nominatim is tried first, then BigDataCloud, then plain coordinates. Results are cached by position, and Nominatim calls are spaced 1.1 seconds apart to respect its usage policy.
3. **Landmark rule.** If the geocoder finds only a town, the resident must add a street or landmark, because the address is the only text a collector sees.
4. **Duplicates.** `count_nearby_reports` counts open reports within 50 m and returns only a number.
5. **Nearby map.** `nearby_reports` returns type, status, date and coordinates rounded to three decimals (about 100 m), with no photos, names or addresses.
6. **Distance.** Collector distances use the haversine formula in the browser.
7. **Completion check.** A job can be completed only within 100 m plus the phone's reported accuracy, capped at 100 m.
8. **Permission handling.** A banner explains whether location is blocked or switched off, and re-checks when the user returns to the app.

## Photos

`compressImage` resizes to at most 1280 px and re-encodes as JPEG, so uploads are a few hundred kilobytes. Files go to the `waste-photos` bucket under the user's own folder (`<user-id>/<timestamp>.jpg`, `proof-` for completion photos, `avatar-` for profile photos), and the public URL is stored on the row.

## Maps

Leaflet through React Leaflet, with CARTO Voyager tiles when a key is set and OpenStreetMap tiles otherwise. Markers are teardrop pins coloured by status. Clustering is a small grid-based layer (`ClusterLayer.jsx`) that groups pins in 64 px cells and zooms in on tap. The admin map adds a hotspot heatmap that bins open reports into roughly 300 m cells.

## Progressive web app

A web app manifest, icons and a minimal service worker make the app installable. An install banner appears when the browser offers installation. The service worker does not cache files, so updates load on the next launch of the installed app.

## Key decisions

| Decision | Reason | Trade-off |
|---|---|---|
| PWA, not a native app | One codebase, instant updates, no app store | No push notifications when closed, limited device APIs |
| Supabase, not a Node and Express server | Auth, database, storage and realtime in one service, and rules sit next to the data | Logic is written in SQL, and migrations are manual |
| Rules in triggers | They hold even if the API is called directly | Harder to unit test |
| Haversine in code, not PostGIS | Simple, with no extension | Slower at very large scale |
| Custom clustering | Small and fits the pin design | Fewer features than a library |
| Tabs in state, no router | Smaller bundle, simpler code | No deep links or back button |
| Public photo bucket | Simple image URLs | Links are not private |
