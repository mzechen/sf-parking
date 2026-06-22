# SF Parking Finder

Find the 5 nearest streets to your location in San Francisco, with per-side
parking rules, street-cleaning schedules (DataSF), meter inventory, and
automatic arrival detection that surfaces parking rules the moment you park.

See **PRD.md** for full product requirements, roadmap, costs, and legal notes.

## Project structure
```
index.html                  Vite entry
src/main.jsx                React mount
src/App.jsx                 Main app (map, streets, rules, cleaning, meters)
src/useArrivalDetection.js  Confidence-tiered arrival detection hook (+ pure, testable core)
PRD.md                      Product requirements document
```

## Run locally
```
npm install
npm run dev
```
Open the printed localhost URL. (Data APIs and geolocation work here because
it runs outside the artifact sandbox.)

## Deploy
Push to GitHub, then import the repo at vercel.com — it auto-detects Vite.
Every `git push` redeploys automatically to the same URL.

## Data sources (no API keys required to start)
- Map tiles: OpenStreetMap (switch to Mapbox before commercial launch)
- Streets: OpenStreetMap Overpass API
- Street cleaning + meters: DataSF (Socrata)
- Location + arrival detection: browser Geolocation (requires HTTPS)

## Notes
- Real-time meter occupancy does not exist publicly (SF removed sensors in 2013).
- Parking rules are corridor-level estimates unless OSM has per-side tags;
  verified vs. estimate is badged in the UI. Always verify posted signage.
- Arrival detection runs only while the app is open/foregrounded (browser limit).
