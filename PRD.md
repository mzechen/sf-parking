# SF Parking Finder — Product Requirements Document

**Status:** Draft v0.1 · Pre-launch (validation stage)
**Last updated:** June 2026
**Owner:** Michael Chen

---

## 1. Problem & Vision

San Francisco parking rules are hyperlocal, vary block-to-block and side-to-side, and change with street-cleaning schedules. Drivers get ticketed for rules they couldn't reasonably know. Existing tools (SpotAngels, Parkopedia) are either ad-heavy, stale, or focused on paid lots.

**Vision:** the fastest way for a driver to know, the moment they park, whether they can leave their car where it is — and to be reminded before they get a ticket.

**Validation thesis to prove first:** drivers will return weekly for accurate, no-friction street-cleaning and parking-rule information tied to where they actually parked. If they don't, the rest of the roadmap is moot.

---

## 2. Current State (what is built today)

A single-page web app (React + Vite + Leaflet), deployable to static hosting. Read-only, no backend, no accounts.

**Shipped features:**

- **Map** — draggable/zoomable Leaflet map with OpenStreetMap tiles. Inlined critical CSS + multi-CDN fallback + tile-host failover (OSM → CARTO) so it renders in restricted environments.
- **Nearest 5 streets** — from the user's geolocation, ranked by true distance. Live street geometry (including alleys) from the OpenStreetMap Overpass API, with an embedded fallback list of ~92 major streets when Overpass is unreachable.
- **Per-side parking rules** — Side A / Side B rules per street, sourced from OSM `parking:lane` tags where present (badged "verified") and corridor-level estimates otherwise (badged "estimate").
- **Per-side street cleaning** — from the DataSF Street Sweeping Schedule dataset, grouped by blockside, with weekday/hours/which-weeks-of-month. Falls back to corridor estimate with an explicit reason (network blocked / HTTP error / no records) when unavailable.
- **Meter inventory** — active meter counts + cap-color breakdown from DataSF.
- **Collapsible sections** for parking, cleaning, and meters.
- **Arrival detection** (`useArrivalDetection` hook) — confidence-tiered: sustained >13 m/s = car (auto-trigger), 5–13 m/s = ambiguous (confirm prompt), walking = silent. Pure logic is unit-tested. Wired to a "Track drive" toggle; on detected arrival, recenters the map and loads parking rules for the parked spot.

**Honesty/trust features (deliberate):** verified-vs-estimate badges, explicit failure reasons, and an in-app note that posted signage governs. These are a differentiator, not decoration — keep them.

**Known limitations (by design or environment):**
- Real-time meter *occupancy* does not exist publicly (SF removed sensors in 2013). The app shows inventory, never "spaces free."
- Many external data calls (Overpass, DataSF, geolocation) are blocked inside the claude.ai artifact sandbox; they work when hosted over HTTPS.
- Arrival detection runs only while the app is open and foregrounded (browser limitation).
- Parking rules are corridor-level unless OSM has per-side tags.

---

## 3. Target Users

- **Primary:** SF residents who park on-street in their own neighborhood and need to avoid street-cleaning and time-limit tickets.
- **Secondary:** visitors/commuters parking in unfamiliar SF neighborhoods.
- **Later / B2B:** delivery drivers, contractors, and small fleets who park repeatedly across the city.

---

## 4. Requirements

### 4.1 Functional — current scope (P0, shipped)

| ID | Requirement |
|----|-------------|
| F1 | Show a draggable, zoomable map centered on the user's location. |
| F2 | Identify and list the 5 nearest streets with distance. |
| F3 | For a selected street, show parking rules for both sides. |
| F4 | For a selected street, show per-side street-cleaning schedule. |
| F5 | Show meter inventory for the selected street. |
| F6 | Detect arrival (car parked) and auto-load rules; confirm when ambiguous. |
| F7 | Clearly distinguish verified data from estimates, and surface failure reasons. |

### 4.2 Functional — next scope (P1, planned)

| ID | Requirement | Notes / dependency |
|----|-------------|--------------------|
| F8 | Overnight-parking recommendation: rank nearest streets by "safe to leave overnight" given tonight's cleaning + time limits. | Pure logic on existing data. |
| F9 | "Move your car" reminder if no good overnight spot, re-checked at 8pm. | **Requires backend + Web Push.** Cannot run in a static site. |
| F10 | Save the parked location and recall it ("where's my car"). | Local storage (P1) → account (P2). |
| F11 | Tesla account connection to pull vehicle location. | **Requires backend + Tesla Fleet API approval + per-use cost.** Premium add-on, not foundation. |
| F12 | Multi-city support via a search box. | Only for cities with usable open data; sequence NYC, LA, Chicago, Seattle. |

### 4.3 Non-functional

| ID | Requirement |
|----|-------------|
| N1 | Mobile-first; usable one-handed on a phone in a parked car. |
| N2 | First meaningful paint < 3s on 4G; map interactive < 5s. |
| N3 | Graceful degradation: every external dependency has a fallback and a stated reason on failure. |
| N4 | Accuracy honesty: never present an estimate as verified; never imply real-time occupancy. |
| N5 | Accessibility: keyboard-navigable lists, ARIA on controls. |
| N6 | Privacy: precise location is sensitive (CCPA/CPRA). Minimize retention; never resell location. |

---

## 5. Architecture

### 5.1 Current (static)
```
Browser (React/Vite/Leaflet)
  ├─ Geolocation API ............ user location, arrival detection
  ├─ Overpass API (OSM) ......... nearby street geometry
  ├─ DataSF Socrata ............. street cleaning + meters
  └─ Tile server (OSM/CARTO) .... basemap
Hosting: static (Vercel/Netlify/Pages free tier)
```

### 5.2 Future (stateful — required for F9/F10/F11)
```
Browser/PWA (or native)
  └─ talks to →  Backend (API + auth)
                   ├─ DB (parked location, prefs, schedules)
                   ├─ Tesla Fleet API (OAuth tokens, server-side only)
                   ├─ Scheduled job (8pm re-check) → Web Push / native notif
                   └─ Proxy/cache for Overpass + DataSF (rate-limit protection)
```

**Decision pending:** PWA + backend (cheaper, faster, iOS push less reliable) vs. native React Native/Expo (reliable reminders + background GPS + OS activity recognition, more work). F9 and reliable background detection both point toward native eventually.

---

## 6. Data Sources & APIs

| Source | Used for | Key needed | Cost | Notes |
|--------|----------|-----------|------|-------|
| OpenStreetMap tiles | Basemap | No | Free | **Not licensed for commercial use** — must move to Mapbox before monetizing. |
| Mapbox (planned) | Basemap (commercial) | Yes (free signup) | $0 under 50K loads/mo, then $5/1K | No spending cap — set billing alerts + domain-restrict token. |
| Overpass (OSM) | Street geometry | No | Free | Public servers rate-limit; cache/self-host at scale. |
| DataSF Socrata | Cleaning, meters | No (optional token) | Free | Street Sweeping dataset intermittently under maintenance. |
| Browser Geolocation | Location, arrival | No | Free | Needs HTTPS; foreground-only on web. |
| Tesla Fleet API | Vehicle location (F11) | Yes (approval) | Per-use (~$10+/mo/acct ballpark) | Backend-only token handling; privacy policy required. |
| Geocoding (F12) | City search | Mapbox token / Nominatim | Free–low | Defer until multi-city. |

---

## 7. Cost Model (operating)

- **Validation (now):** ~$0/mo. Static hosting + free data APIs. Optional domain ~$12/yr.
- **Commercial launch, <50K sessions/mo:** ~$0–20/mo (Mapbox still free, maybe Vercel Pro $20).
- **Traction (~200K sessions/mo):** ~$150–450/mo, **dominated by map tiles.** Reduce via single-init + tile caching.
- Tiles are the only meaningful variable cost while read-only. Backend/DB add modest cost (free tiers go far) once F9–F11 land.

---

## 8. Legal & Compliance

- **Parking-space resale law (SF Police Code §63):** prohibits buying/selling/leasing public on-street spaces. Killed MonkeyParking/Sweetch/ParkModo. **Our model never transacts in spaces** — we sell information/software, which is permitted (SpotAngels, Parkopedia do this). Bright line: charge for the app/data/alerts, never per-spot, never "hold/transfer a space."
- **Map data licensing:** OSM tiles not for commercial use → Mapbox. OSM data is ODbL (attribution; share-alike on derived databases).
- **Accuracy liability:** ToS must state informational-only, posted signage governs. (In-app today; formalize in ToS.)
- **Privacy:** CCPA/CPRA — precise location + (with Tesla) vehicle location are sensitive. Privacy policy, minimal retention, no resale. Tesla requires a published privacy policy to get API approval.
- **Recommended:** 1-hour startup-attorney review before charging money.

---

## 9. Roadmap

- **Phase 0 — Validate (now, ~$0):** deploy static app, use daily, share with 20–30 SF drivers, add analytics + feedback form. *Kill criterion: no weekly return → rework premise.*
- **Phase 1 — Depth:** F8 overnight recommendation, F10 save parked location (local). Lean into verified-vs-estimate accuracy as the moat.
- **Phase 2 — Productize:** backend, accounts, F9 reminders (decide PWA vs native), F11 Tesla as premium. Form LLC, Mapbox contract, ToS/privacy policy, attorney review. Freemium: rules free, alerts paid (~$2–4/mo). Explore B2B (fleets/contractors).
- **Phase 3 — Expand:** F12 multi-city + search box, in open-data order (NYC, LA, Chicago, Seattle).

---

## 10. Open Questions / Risks

- **Differentiation vs. SpotAngels** (free, crowdsourced, multi-city) — biggest competitive risk. Accuracy honesty + arrival-triggered UX is the wedge; validate it's enough.
- **Accuracy liability** — someone will get a ticket and blame the app. ToS + honest badging mitigate.
- **PWA vs native** for F9/F11 — affects cost, timeline, reliability. Decide before Phase 2.
- **Tesla economics** — per-use cost across many users must fit the premium price. Model before building F11.
- **GPS in urban canyons** (downtown SF) — degrades arrival detection; thresholds need real-trip tuning.
