# SF Parking Finder — Action Items

Two tracks: **(1) Publish to GitHub + Vercel** and **(2) Add the necessary APIs.**
Checkbox format so you can work through them in order. Estimated times are for
someone who hasn't done it before.

---

## Code review summary (read first)

The consolidated project **builds clean** (33 modules, no errors) and is
deploy-ready as-is. Findings from the review:

- ✅ No blocking issues. You can deploy today.
- ⚠️ **Minor — dual geolocation consumers.** `App.jsx` runs a one-shot
  `getCurrentPosition` for initial location, and the arrival hook runs a
  continuous `watchPosition` when "Track drive" is on. Both work, but running
  both wastes battery. *Low priority* — fix when you optimize battery (see API
  track, optional).
- ⚠️ **Tiles are dev-only-licensed.** OpenStreetMap tiles are fine for a free
  feedback build but not for commercial use. This is the one item that becomes
  mandatory before you charge money (Track 2, Phase 2).
- ℹ️ Real-time meter occupancy is intentionally absent (doesn't exist publicly).
  Don't let a tester file this as a bug.

---

## TRACK 1 — Publish to GitHub & host on Vercel

### Phase A — One-time tool setup (~15 min)
- [ ] Install Node.js LTS from nodejs.org (gives you `npm` and `npx`).
- [ ] Create a free GitHub account (github.com).
- [ ] Create a free Vercel account (vercel.com) — **sign up with GitHub** so they're linked.
- [ ] Install Git if not already present (`git --version` to check).

### Phase B — Get the project running locally (~10 min)
- [ ] Unzip `sf-parking-app.zip`; open a terminal in the `deploy/` folder.
- [ ] Run `npm install`.
- [ ] Run `npm run dev`; open the printed `localhost` URL.
- [ ] Confirm in a real browser tab: map loads, geolocation prompt appears,
      nearest streets populate, a street shows per-side rules + cleaning.
      (These work here because it's outside the artifact sandbox.)
- [ ] Optional: rename the folder from `deploy` to `sf-parking` for clarity.

### Phase C — Push to GitHub (~10 min)
- [ ] In the project folder: `git init`
- [ ] `git add .`
- [ ] `git commit -m "Initial SF Parking Finder"`
- [ ] On github.com, create a new **empty** repo named `sf-parking` (no README/gitignore — you have them).
- [ ] Run the two commands GitHub shows under "push an existing repository":
      `git remote add origin <your-repo-url>` then `git branch -M main` then `git push -u origin main`.
- [ ] Refresh the GitHub repo page; confirm your files are there.

### Phase D — Deploy on Vercel (~5 min)
- [ ] On vercel.com → **Add New… → Project** → import your `sf-parking` repo.
- [ ] Vercel auto-detects Vite (Framework Preset: Vite; Build: `npm run build`; Output: `dist`). Leave defaults.
- [ ] Click **Deploy**. Wait ~60s.
- [ ] Open the live `*.vercel.app` URL on your phone; re-confirm map + location + data all work over HTTPS.

### Phase E — Set up the update loop & feedback (~15 min)
- [ ] Verify the loop: make a tiny edit, then `git add . && git commit -m "test" && git push`.
      Confirm Vercel auto-redeploys (Deployments tab) within ~1 min.
- [ ] Add a feedback channel: a Google Form / Tally link, or a `mailto:` button in the header.
- [ ] Enable analytics: Vercel → project → **Analytics** tab (or add Plausible) to track returning users.
- [ ] (Optional) Buy a domain (~$12/yr) and add it under Vercel → Settings → Domains. Skip until validated.
- [ ] Share the URL with 20–30 SF drivers. **Watch the kill criterion: do they come back weekly?**

---

## TRACK 2 — Add the necessary APIs

Ordered by when you actually need them. **Nothing here blocks launch** — the app
works key-free today. Items are grouped by phase.

### Phase 1 — Works now, no keys (verify only)
- [ ] **Overpass (streets):** confirm nearby alleys (e.g. Morris St) load on the
      deployed site. No setup. If rate-limited later, see scaling item below.
- [ ] **DataSF (cleaning + meters):** confirm per-side cleaning loads. If it shows
      "under maintenance / HTTP 5xx," that's DataSF's side — retry later.
- [ ] **Geolocation + arrival detection:** confirm the "Track drive" toggle reads
      speed and the confirm-prompt appears for slow/ambiguous stops.
- [ ] *(Optional, 2 min)* Register a free **Socrata app token** at
      data.sfgov.org for higher DataSF rate limits; add it as an `X-App-Token`
      header on the meter + sweep fetches.

### Phase 2 — Required before commercial launch
- [ ] **Switch map tiles to Mapbox** (replaces OSM tiles, which aren't licensed for commercial use):
  - [ ] Sign up at mapbox.com → create a **public access token**.
  - [ ] **Restrict the token to your domain(s)** (URL restrictions in token settings).
  - [ ] **Set a billing alert / usage cap** — Mapbox has no hard spend cap; protect against runaway bills.
  - [ ] In `bootMap` (App.jsx), swap the tile URL to Mapbox's style URL + token; update attribution.
  - [ ] Store the token in a Vercel **environment variable** (`VITE_MAPBOX_TOKEN`), not hard-coded.
  - [ ] Re-test on the deployed site.
- [ ] **Battery optimization** (pairs with going commercial): collapse the dual
      geolocation consumers — let the arrival hook be the single source of position
      when tracking is on; lower accuracy until movement is detected.
- [ ] **Proxy/cache Overpass & DataSF** through your own backend to avoid public
      rate limits at real traffic. (Becomes relevant only with the backend below.)

### Phase 2/3 — Stateful features (need a backend; decide PWA vs native first)
> These three all require a backend + likely accounts. Do the **PWA-vs-native
> decision** before starting. None are needed for validation.

- [ ] **Backend stand-up** (only when starting F9/F10/F11):
  - [ ] Choose host (Vercel Serverless Functions / Supabase / a small Node service).
  - [ ] Choose DB (Supabase or Neon free tier) for parked location, prefs, schedules.
- [ ] **8pm "move your car" reminder (F9):**
  - [ ] Add a scheduled job (cron) that re-checks overnight conditions at 8pm.
  - [ ] Add Web Push (VAPID keys) — or native local notifications if you go native.
  - [ ] Note: iOS web push only works for installed PWAs and is less reliable; this is the main native-vs-PWA tradeoff.
- [ ] **Tesla Fleet API (F11) — premium add-on, not foundation:**
  - [ ] Register an app at developer.tesla.com → get Client ID/Secret.
  - [ ] Host a **public key** + **privacy policy** at your domain (required for approval).
  - [ ] Implement Tesla **OAuth** flow; request the **Vehicle Location** scope.
  - [ ] Store/refresh tokens **server-side only** (never in the frontend).
  - [ ] **Model the per-use cost** (wakes/data/commands) against your premium price before building.
- [ ] **Privacy/legal (before charging or storing location):**
  - [ ] Publish a privacy policy (also required for Tesla approval).
  - [ ] Publish Terms of Service stating informational-only / posted signage governs.
  - [ ] Minimize location retention; never resell location (CCPA/CPRA).
  - [ ] 1-hour startup-attorney review of the model + ToS.

### Phase 3 — Multi-city (only if validated)
- [ ] **Geocoding for the city search box** — reuse the Mapbox token, or Nominatim (free, rate-limited).
- [ ] Build a per-city **data adapter** for each expansion city (NYC, LA, Chicago, Seattle) — each has a different open-data schema.

---

## Suggested order of attack
1. Track 1 entirely (get it live this week — it's ~1 hour total).
2. Track 2 Phase 1 verification (confirm the key-free APIs work on the live site).
3. Stop. Gather feedback. Watch the weekly-return signal.
4. Only if validated: Track 2 Phase 2 (Mapbox), then the backend decision for F9–F11.
