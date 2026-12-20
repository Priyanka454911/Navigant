# NAVIGANT

**Don't Just Find a Route. Find a Safer Way.**

NAVIGANT – An Intelligent Road Safety and Navigation Platform for Safer Rural Roads and Highways.

NAVIGANT is a client-side web application that helps drivers plan routes in India and see road-safety context on a map: posted speed-limit comparison from a **simulated** demo trip, mapped OpenStreetMap infrastructure along a calculated route, official historical crash statistics at the **state/national aggregate** level, and clearly labelled sample hazards for demonstration.

It is built for the IIT Madras Road Safety Hackathon theme **Safer Speeds on Rural Roads and Highways**. It is a frontend-only prototype. It does **not** provide live traffic, verified real-time accident feeds, real vehicle telemetry, or operational overspeed prevention.

---

## The problem

Speeding and late awareness of road hazards contribute to severe crashes on Indian highways, rural corridors, and urban arterials. Drivers often meet abrupt speed-limit drops, poorly lit stretches, construction, and high-risk junctions without timely, local context.

Publicly available data is also fragmented:

- OpenStreetMap describes **mapped** roads and tags, not live physical conditions.
- Official MoRTH figures are **historical, aggregated** crash counts, not GPS black-spot coordinates.
- Government incident systems such as e-DAR / iRAD are not openly usable from an unauthenticated browser app.

NAVIGANT shows how those layers can sit together in one interface **without** mixing them up or presenting demo data as official.

---

## What NAVIGANT is (and is not)

| NAVIGANT **does** | NAVIGANT **does not** |
| --- | --- |
| Plan driving routes in India with real OSM search and OSRM geometry | Monitor live traffic or congestion |
| Request browser GPS **only** when the user clicks locate / “Use my current location” | Stream real vehicle speed, OBD-II, or phone telemetry |
| Overlay OSM infrastructure tags along a calculated route | Treat OSM tags as verified current road conditions |
| Show MoRTH 2022 **state/national totals** | Plot official accident GPS points (none are in the dataset) |
| Run a **simulated** Indore trip for the Safety Dashboard | Prevent overspeeding in the real world |
| Persist UI preferences in `localStorage` | Store accounts, trips, or reports on a server |

---

## Key features

### Navigation

- Full-screen Leaflet map with OpenStreetMap tiles.
- Origin and destination search limited to India via **OpenStreetMap Nominatim** (debounced suggestions).
- Driving route via public **OSRM** (`router.project-osrm.org`) with real distance and estimated duration from the service (not fabricated).
- Optional browser Geolocation (explicit user action; coordinates stay in the browser).
- State / Union Territory selector (All India, 28 states, 8 UTs). Default focus: **Madhya Pradesh**. Boundaries from bundled GeoJSON.
- Route-corridor overlay of OpenStreetMap infrastructure from **Overpass API** (lighting, surface/smoothness, construction, access restrictions, traffic signals).
- Demo hazard markers (potholes, lighting, accident-prone sample, waterlogging, construction, blockage) that can be toggled separately from OSM layers.
- Compact **Route Safety Data** panel: OSM infra, demo hazards, and MoRTH aggregates for the selected state (or national totals).
- Optional on-map speed HUD during an active calculated route. The speed values come from the **simulated** dashboard session, not from the vehicle or GPS.

### Safety Dashboard

- Simulated vehicle stepping along a fixed Indore demo loop (`src/data/mockRoute.ts`).
- Speedometer comparing simulated speed vs. waypoint speed limit: **Safe**, **Caution** (within 5 km/h of the limit), **Overspeeding** (above the limit).
- Automatic alert log for overspeed and risky-zone entry, plus manual demo triggers.
- Trip metrics (average speed, overspeed count, safety score) and a lightweight SVG speed-vs-limit chart. Metrics are labelled as simulated telemetry.

### Recent trips

- Session-only list of up to 10 calculated OSRM routes (from/to, distance, ETA).
- Not persisted after refresh. No backend history.

### Settings

- Theme: dark, light, or system.
- Language: English and Hindi.
- Distance units: kilometres or miles.
- Map layer toggles (demo hazards, OSM infra, state boundaries).
- Navigation HUD and in-map hazard warning toggles.
- Push notifications: **disabled / upcoming** (needs a backend).
- Privacy note: GPS is on-demand and not sent to a NAVIGANT server.

### Account UI (preview)

- Login / Sign Up screens are **UI previews**. Submitting the form does not create or authenticate an account.
- The app is usable in **Guest Mode** with no sign-in.

### Report Hazard — coming soon

The **Report Hazard** header action is **not implemented**. It only shows a notice that community reporting (potholes, roadblocks, and similar) will need backend persistence. Verified and community hazard arrays in code are currently empty.

---

## Technologies and APIs

| Layer | Choice |
| --- | --- |
| UI | React 18, TypeScript |
| Bundler | Vite 6 |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Icons | Lucide React |
| Map | Leaflet, React Leaflet, OSM raster tiles (`tile.openstreetmap.org`) |
| Search | OpenStreetMap Nominatim (`nominatim.openstreetmap.org`) |
| Routing | OSRM public demo server (`router.project-osrm.org`) |
| Road tags | Overpass API (`overpass.openstreetmap.fr`, with `overpass-api.de` and `overpass.kumi.systems` fallbacks) |
| Boundaries | Local GeoJSON: `public/data/india-states.geojson` (GADM-derived / [geohacker/india](https://github.com/geohacker/india)) |
| Official stats | Bundled MoRTH *Road Accidents in India – 2022* aggregates (`src/data/morthStats.ts`) |
| Persistence | Browser `localStorage` for preferences only |

No paid APIs and **no environment variables** are required. Public OSM services may rate-limit or go offline; routing still works if Overpass fails.

---

## Project structure

```text
NAVIGANT/
├── index.html                      # App shell, theme boot script
├── package.json
├── tsconfig.json
├── vite.config.ts
├── public/
│   └── data/
│       └── india-states.geojson    # State / UT boundaries
└── src/
    ├── main.tsx                    # React entry
    ├── App.tsx                     # Views: Navigation, Dashboard, Trips, Settings
    ├── index.css
    ├── components/
    │   ├── NavigationPanel.tsx     # Nominatim search + OSRM routing
    │   ├── RiskyZoneMap.tsx        # Leaflet map, OSM/MoRTH/demo layers
    │   ├── SpeedMonitor.tsx
    │   ├── SafetyAnalytics.tsx
    │   ├── HazardAlerts.tsx
    │   ├── SimControls.tsx
    │   ├── SettingsPanel.tsx
    │   └── AuthScreen.tsx          # Login / signup preview
    ├── contexts/
    │   └── PreferencesContext.tsx  # Theme, language, units, map prefs
    ├── data/
    │   ├── mockRoute.ts            # Simulated Indore waypoints & risky zones
    │   ├── routeHazards.ts         # Demo hazards; empty verified/community lists
    │   ├── morthStats.ts           # Official 2022 aggregates
    │   └── indiaStates.ts          # 28 states + 8 UTs
    ├── hooks/
    │   └── useVehicleSimulation.ts
    ├── i18n/
    │   └── translations.ts         # English / Hindi
    ├── services/
    │   ├── navigationService.ts    # Nominatim + OSRM
    │   └── overpassService.ts      # OSM infrastructure along the route
    ├── types/
    │   └── roadguard.ts            # Shared types (internal filename unchanged)
    └── utils/
        └── routeHazardFilter.ts    # Keep hazards near the OSRM polyline
```

---

## Prerequisites

- **Node.js** 18 or newer
- **npm** (bundled with Node.js)
- macOS, Linux, or Windows
- A modern browser (Geolocation is optional and user-initiated)

---

## Installation and local setup (macOS / Linux)

From the NAVIGANT project directory:

```bash
cd NAVIGANT
npm install
```

No `.env` file is needed.

---

## Environment variables

This project does **not** use environment variables or API keys. Search, routing, tiles, and Overpass calls go to public endpoints from the browser.

If those public endpoints are blocked or rate-limited, location search, routing, or OSM infra markers may fail until the service recovers.

---

## Development server

```bash
npm run dev
```

Vite prints a local URL (typically `http://localhost:5173`). Open it in the browser.

---

## Production build

```bash
npm run build
```

This runs TypeScript (`tsc -b`) then Vite and writes static files to `dist/`.

Preview the production build locally:

```bash
npm run preview
```

---

## Data sources and limitations

NAVIGANT **labels data by class** so demo content is not presented as official or live.

### 1. OpenStreetMap data (real mapped data)

| Use | Source | What it is | What it is not |
| --- | --- | --- | --- |
| Map tiles | OSM raster tiles | Community-mapped basemap | Live camera or traffic feed |
| Place search | Nominatim | Real geocoded Indian places | Guaranteed completeness of every locality |
| Driving route | OSRM | Real road-network path, distance, duration | Live traffic-adjusted ETA |
| Infrastructure | Overpass (`lit`, `surface`, `smoothness`, `highway=construction`, access tags, `traffic_signals`) | Tags as last mapped in OSM | Confirmation of current lighting, potholes, or works |
| Boundaries | Bundled GeoJSON | Administrative outlines for zoom/highlight | Accident locations |

Overpass queries sample a small number of points along the route to respect public usage limits. Mirrors can return errors, XML error pages, or empty results; the app then shows an unavailability message and keeps the route.

### 2. Official historical MoRTH statistics

Bundled from the Ministry of Road Transport and Highways, *Road Accidents in India – 2022* ([morth.gov.in](https://www.morth.gov.in/)):

- National totals (accidents and fatalities).
- Selected state-level figures (Tamil Nadu, Madhya Pradesh, Maharashtra, Uttar Pradesh) as published aggregates.

These numbers appear in the Route Safety Data panel as **Official Data** / **Aggregated**. They are **not** GPS coordinates and are **not** live 2026 incident counts.

### 3. Simulated demo data

Clearly badged **Simulated Demo Data** / **Demo**:

- Indore waypoint loop, speeds, and posted limits (`src/data/mockRoute.ts`).
- Sample risky zones (sharp curve, school zone, accident-prone area, construction) — **not** government-verified black spots.
- Sample route hazards (`src/data/routeHazards.ts`) for the Indore corridor.
- Safety Dashboard speed, alerts, overspeed count, and safety score.

Dashboard copy states that metrics reflect the simulated Indore session.

### Sources reviewed and **not** integrated

| Source | Why it is not in the app |
| --- | --- |
| **e-DAR / iRAD** | Government-authenticated portal; not usable from an unauthenticated client |
| **data.gov.in** APIs | Require a registered API key; a key cannot be safely shipped in a frontend-only app |

Verified and community-reported hazard lists exist in code but are **empty** until a genuine public feed or backend exists.

---

## How to use (quick tour)

1. **Navigation** — Search origin and destination (or use current location), then **Find Routes**. Inspect OSM infra and official MoRTH aggregates. Toggle **Demo Hazards** if you want sample markers.
2. **Safety Dashboard** — Play / pause / reset the simulated Indore trip; use `1x` / `2x` / `5x`; optionally **Trigger Overspeed** or **Trigger Hazard**.
3. **Recent Trips** — Re-open a route calculated in this browser session.
4. **Settings** — Theme, Hindi/English, units, map layers.
5. **Report Hazard** — Coming soon (notice only).

---

## Current limitations

- Frontend only: no backend, no user accounts, no saved places, no trip database.
- Speed HUD and dashboard telemetry are **simulated**, even when an OSRM route is shown.
- No turn-by-turn voice guidance and no live traffic.
- No operational overspeed control (no vehicle interface).
- Report Hazard is not implemented.
- Push notifications are not implemented.
- Public Nominatim / OSRM / Overpass services can be slow or unavailable.

---

## Privacy

NAVIGANT requests browser location only after **Use my current location** or the map locate control. Coordinates are used in-browser for Nominatim/OSRM and are not stored on a NAVIGANT server (there is none). Theme, language, units, and layer toggles stay in `localStorage`.

---

## License and attribution

Map data and tiles © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors. Search: Nominatim. Routing: OSRM. Road tags: Overpass API. Boundaries: GADM-derived geohacker/india dataset. Official crash totals: MoRTH *Road Accidents in India – 2022*.

---

## Team

- **Team Name:** Traffic_Titans

### Team Members

1. **Priyanka Das** — Team Lead & Project Developer
2. **Anvesh Shingare** — Ideation and Concept Developer
