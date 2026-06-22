import { useState, useEffect, useRef, useCallback } from "react";

/**
 * Arrival detection via phone GPS, using a confidence-tiered model instead of
 * trying to classify transport mode (which is unreliable, especially scooter vs car).
 *
 * The question we answer is binary: "did a CAR journey just end here?"
 * We decide that from the PEAK sustained speed during the trip:
 *   - peaked > CAR_SPEED         -> almost certainly a car -> auto-trigger
 *   - peaked in AMBIGUOUS band   -> scooter/bike/slow traffic -> ask the user
 *   - never left walking speed   -> not a car -> stay silent
 *
 * Detection of "stopped" uses hysteresis + a dwell timer so red lights don't
 * count as arrival.
 */

// ── tunable thresholds (m/s) ────────────────────────────────────────────────
export const CONFIG = {
  CAR_SPEED: 13,        // ~29 mph sustained -> only a car sustains this
  MOVING_SPEED: 5,      // enter "moving" above this (smoothed)
  STOPPED_SPEED: 1,     // considered stopped below this (smoothed)
  DWELL_MS: 150000,     // must stay stopped this long to count as arrived (2.5 min)
  CAR_SUSTAIN_MS: 8000, // must hold CAR_SPEED this long to mark "definitely car"
  SMOOTH_N: 8,          // rolling-average window for speed
  MAX_DRIFT_M: 30,      // position must not wander more than this while "stopped"
};

const R = 6371000;
function haversine(a, b, c, d) {
  const dLat = ((c - a) * Math.PI) / 180, dLng = ((d - b) * Math.PI) / 180;
  const la1 = (a * Math.PI) / 180, la2 = (c * Math.PI) / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

/**
 * Pure state machine — no React, no geolocation — so it's unit-testable.
 * Feed it samples; it returns the next state. Keep `st` in a ref across calls.
 *
 * sample: { lat, lng, speed (m/s, may be null), t (ms epoch) }
 * returns one of: "unknown" | "moving" | "arrived"
 * and annotates st.confidence: "car" | "ambiguous" | "not_car"
 */
export function createDetector(cfg = CONFIG) {
  return {
    phase: "unknown",
    speeds: [],          // rolling raw speeds
    peakSpeed: 0,
    carSustainStart: null,
    confidence: "not_car",
    stoppedSince: null,
    stopAnchor: null,    // {lat,lng} where we first went slow
    arrivedAt: null,     // {lat,lng,t,confidence} once arrived
  };
}

export function feed(st, sample, cfg = CONFIG) {
  const { lat, lng, t } = sample;
  // derive speed: prefer GPS-reported, else compute from last point
  let speed = sample.speed;
  if (speed == null && st._lastPt) {
    const d = haversine(st._lastPt.lat, st._lastPt.lng, lat, lng);
    const dt = (t - st._lastPt.t) / 1000;
    speed = dt > 0 ? d / dt : 0;
  }
  if (speed == null || isNaN(speed) || speed < 0) speed = 0;
  st._lastPt = { lat, lng, t };

  // rolling-average smoothing
  st.speeds.push(speed);
  if (st.speeds.length > cfg.SMOOTH_N) st.speeds.shift();
  const smooth = st.speeds.reduce((a, b) => a + b, 0) / st.speeds.length;

  // track sustained car-speed to raise confidence
  if (smooth > cfg.CAR_SPEED) {
    if (st.carSustainStart == null) st.carSustainStart = t;
    else if (t - st.carSustainStart >= cfg.CAR_SUSTAIN_MS) st.confidence = "car";
  } else {
    st.carSustainStart = null;
  }
  st.peakSpeed = Math.max(st.peakSpeed, smooth);

  // ── phase transitions ──
  if (st.phase === "unknown" || st.phase === "arrived") {
    if (smooth > cfg.MOVING_SPEED) {
      st.phase = "moving";
      st.stoppedSince = null;
      st.stopAnchor = null;
      st.arrivedAt = null;
      // reset peak/confidence for a fresh trip
      if (st.phase === "moving" && st._tripReset !== true) {
        st.peakSpeed = smooth;
        st.confidence = "not_car";
        st._tripReset = true;
      }
    }
  } else if (st.phase === "moving") {
    st._tripReset = false;
    if (smooth < cfg.STOPPED_SPEED) {
      if (st.stoppedSince == null) {
        st.stoppedSince = t;
        st.stopAnchor = { lat, lng };
      } else {
        // ensure we haven't drifted (GPS jitter / slow crawl)
        const drift = haversine(st.stopAnchor.lat, st.stopAnchor.lng, lat, lng);
        if (drift > cfg.MAX_DRIFT_M) {
          // moved too much; reset the dwell anchor
          st.stoppedSince = t;
          st.stopAnchor = { lat, lng };
        } else if (t - st.stoppedSince >= cfg.DWELL_MS) {
          // ARRIVED. classify by trip's peak speed.
          const confidence =
            st.peakSpeed > cfg.CAR_SPEED || st.confidence === "car" ? "car"
            : st.peakSpeed > cfg.MOVING_SPEED ? "ambiguous"
            : "not_car";
          st.phase = "arrived";
          st.confidence = confidence;
          st.arrivedAt = { lat: st.stopAnchor.lat, lng: st.stopAnchor.lng, t, confidence };
        }
      }
    } else {
      // moving again — clear any partial stop
      st.stoppedSince = null;
      st.stopAnchor = null;
    }
  }

  st.smooth = smooth;
  return st.phase;
}

/**
 * React hook wrapping the detector over watchPosition.
 *
 * Returns:
 *  - phase: "unknown" | "moving" | "arrived"
 *  - arrival: { lat, lng, t, confidence } | null   (the car's parked location)
 *  - confidence: "car" | "ambiguous" | "not_car"
 *  - speed: current smoothed speed (m/s)
 *  - error: geolocation error message | null
 *  - confirmArrival(): force-accept an ambiguous arrival
 *  - dismissArrival(): reject an arrival and resume watching
 *  - reset(): clear state and start a new trip
 *
 * onArrival(arrival) fires once when a high-confidence (car) arrival is detected,
 * or after confirmArrival() for ambiguous ones.
 */
export function useArrivalDetection({ enabled = true, onArrival, config = CONFIG } = {}) {
  const [phase, setPhase] = useState("unknown");
  const [arrival, setArrival] = useState(null);
  const [confidence, setConfidence] = useState("not_car");
  const [speed, setSpeed] = useState(0);
  const [error, setError] = useState(null);
  const stRef = useRef(createDetector(config));
  const watchRef = useRef(null);
  const firedRef = useRef(false);
  const onArrivalRef = useRef(onArrival);
  useEffect(() => { onArrivalRef.current = onArrival; }, [onArrival]);

  const reset = useCallback(() => {
    stRef.current = createDetector(config);
    firedRef.current = false;
    setPhase("unknown"); setArrival(null); setConfidence("not_car"); setSpeed(0);
  }, [config]);

  const confirmArrival = useCallback(() => {
    const a = stRef.current.arrivedAt;
    if (a && !firedRef.current) {
      firedRef.current = true;
      setArrival(a);
      onArrivalRef.current && onArrivalRef.current(a);
    }
  }, []);

  const dismissArrival = useCallback(() => {
    // reject this arrival; go back to watching without re-firing
    stRef.current.phase = "unknown";
    stRef.current.arrivedAt = null;
    firedRef.current = false;
    setPhase("unknown"); setArrival(null);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    if (!("geolocation" in navigator)) { setError("Geolocation not supported"); return; }

    watchRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setError(null);
        const sample = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          speed: pos.coords.speed, // m/s or null
          t: pos.timestamp || Date.now(),
        };
        const p = feed(stRef.current, sample, config);
        setPhase(p);
        setSpeed(stRef.current.smooth || 0);
        setConfidence(stRef.current.confidence);

        if (p === "arrived" && !firedRef.current) {
          const a = stRef.current.arrivedAt;
          if (a && a.confidence === "car") {
            // high confidence -> fire immediately
            firedRef.current = true;
            setArrival(a);
            onArrivalRef.current && onArrivalRef.current(a);
          }
          // ambiguous -> leave arrival null; UI should prompt and call confirmArrival()
        }
      },
      (err) => { setError(err.message || "Location error"); },
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 15000 }
    );

    return () => {
      if (watchRef.current != null) navigator.geolocation.clearWatch(watchRef.current);
      watchRef.current = null;
    };
  }, [enabled, config]);

  return {
    phase, arrival, confidence, speed, error,
    needsConfirm: phase === "arrived" && !arrival && stRef.current.arrivedAt?.confidence === "ambiguous",
    confirmArrival, dismissArrival, reset,
  };
}
