export interface CameraPose {
  lat: number;
  lng: number;
  altitudeMeters: number;
  headingDeg: number;
  pitchDeg: number;
  cloudOpacity: number;
  nightLightsOpacity: number;
  /** UTC ISO string or fractional hour offset for cinematic terminator lighting transition */
  sunHourUtc: number;
  villaBlendOpacity: number;
  villaScale: number;
  villaBlurPx: number;
  revealOpacity: number;
  sceneId:
    | 'outer-space'
    | 'approach-earth'
    | 'middle-east'
    | 'persian-gulf'
    | 'qeshm-island'
    | 'luc-location'
    | 'villa-transition'
    | 'luc-reveal';
}

export function clampProgress(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

interface Waypoint {
  p: number;
  altitudeMeters: number;
  headingDeg: number;
  pitchDeg: number;
  targetLock: number;
  spaceLatOffset: number;
  spaceLngOffset: number;
}

/**
 * Continuous 8-scene camera trajectory from Deep Outer Space (21,500 km)
 * plunging vertically straight down into LUC Villa's exact Qeshm coordinates
 * (26.7352235, 55.8398091) at nadir (-89.5 deg) for razor-sharp satellite detail.
 */
const CAMERA_WAYPOINTS: Waypoint[] = [
  // Scene 01 — Outer Space (cinematic planet framing)
  { p: 0.0, altitudeMeters: 21_500_000, headingDeg: 0, pitchDeg: -89.5, targetLock: 0, spaceLatOffset: -3.5, spaceLngOffset: -11.0 },
  // Scene 02 — Approach to Earth (curving atmospheric limb & cloud relief)
  { p: 0.16, altitudeMeters: 5_600_000, headingDeg: 4, pitchDeg: -80, targetLock: 0.55, spaceLatOffset: -1.5, spaceLngOffset: -4.0 },
  // Scene 03 — Middle East
  { p: 0.34, altitudeMeters: 1_200_000, headingDeg: 2, pitchDeg: -82, targetLock: 0.94, spaceLatOffset: -0.4, spaceLngOffset: -0.4 },
  // Scene 04 — Persian Gulf
  { p: 0.52, altitudeMeters: 230_000, headingDeg: 0, pitchDeg: -86, targetLock: 1.0, spaceLatOffset: 0, spaceLngOffset: 0 },
  // Scene 05 — Qeshm Island (direct overhead view showing true island geometry)
  { p: 0.68, altitudeMeters: 38_000, headingDeg: 0, pitchDeg: -89.5, targetLock: 1.0, spaceLatOffset: 0, spaceLngOffset: 0 },
  // Scene 06 — Exact LUC Location (vertical nadir plunge onto exact plot)
  { p: 0.85, altitudeMeters: 1_500, headingDeg: 0, pitchDeg: -89.5, targetLock: 1.0, spaceLatOffset: 0, spaceLngOffset: 0 },
  // Scene 07 — Final Vertical Arrival & Crisp Villa Blend
  { p: 0.93, altitudeMeters: 220, headingDeg: 0, pitchDeg: -89.5, targetLock: 1.0, spaceLatOffset: 0, spaceLngOffset: 0 },
  // Scene 08 — LUC Reveal Hold
  { p: 1.0, altitudeMeters: 160, headingDeg: 0, pitchDeg: -89.5, targetLock: 1.0, spaceLatOffset: 0, spaceLngOffset: 0 },
];

export function getSceneIdAtProgress(progress: number): CameraPose['sceneId'] {
  const p = clampProgress(progress);
  if (p < 0.14) return 'outer-space';
  if (p < 0.3) return 'approach-earth';
  if (p < 0.48) return 'middle-east';
  if (p < 0.64) return 'persian-gulf';
  if (p < 0.79) return 'qeshm-island';
  if (p < 0.89) return 'luc-location';
  if (p < 0.95) return 'villa-transition';
  return 'luc-reveal';
}

export function computeCameraPoseAtProgress(
  progress: number,
  targetLat: number,
  targetLng: number,
): CameraPose {
  const p = clampProgress(progress);

  let w0 = CAMERA_WAYPOINTS[0];
  let w1 = CAMERA_WAYPOINTS[CAMERA_WAYPOINTS.length - 1];
  for (let i = 0; i < CAMERA_WAYPOINTS.length - 1; i++) {
    if (p >= CAMERA_WAYPOINTS[i].p && p <= CAMERA_WAYPOINTS[i + 1].p) {
      w0 = CAMERA_WAYPOINTS[i];
      w1 = CAMERA_WAYPOINTS[i + 1];
      break;
    }
  }

  const span = Math.max(1e-6, w1.p - w0.p);
  const rawT = Math.max(0, Math.min(1, (p - w0.p) / span));
  const t = lerp(rawT, rawT * rawT * (3 - 2 * rawT), 0.35);

  const altitudeMeters = Math.exp(lerp(Math.log(w0.altitudeMeters), Math.log(w1.altitudeMeters), t));
  const headingDeg = lerp(w0.headingDeg, w1.headingDeg, t);
  const pitchDeg = lerp(w0.pitchDeg, w1.pitchDeg, t);
  const targetLock = lerp(w0.targetLock, w1.targetLock, t);

  // Near-nadir optical projection keeps targetLat/targetLng dead-center during vertical plunge
  const headingRad = (headingDeg * Math.PI) / 180;
  const pitchAbsRad = (Math.abs(pitchDeg) * Math.PI) / 180;
  const groundDistMeters = Math.min(
    altitudeMeters * 1.4,
    altitudeMeters / Math.max(0.2, Math.tan(pitchAbsRad)),
  );
  const metersPerDegLat = 111_320;
  const metersPerDegLng = 111_320 * Math.max(0.2, Math.cos((targetLat * Math.PI) / 180));

  const aimedLatOffset = -(groundDistMeters * Math.cos(headingRad)) / metersPerDegLat;
  const aimedLngOffset = -(groundDistMeters * Math.sin(headingRad)) / metersPerDegLng;

  const spaceLatOffset = lerp(w0.spaceLatOffset, w1.spaceLatOffset, t);
  const spaceLngOffset = lerp(w0.spaceLngOffset, w1.spaceLngOffset, t);

  const lat = targetLat + lerp(spaceLatOffset, aimedLatOffset, targetLock);
  const lng = targetLng + lerp(spaceLngOffset, aimedLngOffset, targetLock);

  // Cloud veil dissolves cleanly before Qeshm high-res imagery
  const cloudOpacity = 0.85 * (1 - smoothstep(0.26, 0.54, p));

  // Night city lights on the shaded crescent fade away smoothly as we enter sunlit Middle East
  const nightLightsOpacity = 0.92 * (1 - smoothstep(0.22, 0.48, p));

  // Cinematic 3/4 orbital twilight terminator in space (12:25 UTC) shifting smoothly to crisp daylight (08:30 UTC) over Qeshm
  const sunHourUtc = lerp(12.42, 8.5, smoothstep(0.08, 0.52, p));

  // Keep crystal-clear vertical satellite all the way to ~400m before crisp atmospheric villa crossfade
  const villaBlendOpacity = smoothstep(0.895, 0.955, p);
  const villaScale = lerp(1.12, 1.0, smoothstep(0.895, 0.97, p));
  const villaBlurPx = lerp(3, 0, smoothstep(0.9, 0.955, p));

  // Scene 08 brand reveal
  const revealOpacity = smoothstep(0.945, 0.985, p);

  return {
    lat,
    lng,
    altitudeMeters,
    headingDeg,
    pitchDeg,
    cloudOpacity,
    nightLightsOpacity,
    sunHourUtc,
    villaBlendOpacity,
    villaScale,
    villaBlurPx,
    revealOpacity,
    sceneId: getSceneIdAtProgress(p),
  };
}
