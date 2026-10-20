import { MapLocation } from '@/constants/map-locations';
import { estimateRoadDistanceMeters } from '@/lib/geo';

/**
 * Single place for the cost-sharing rate used on the app side.
 * Mock value — will come from the system's cost-sharing policy config.
 */
export const COST_RATE_PER_KM = 5000;

/** ± spread of the system estimate: the exact fare depends on the driver's route and co-riders. */
const ESTIMATE_SPREAD = 0.15;
const ROUND_TO_VND = 1000;
/** Below this the two points are effectively the same place — no meaningful fare. */
const MIN_DISTANCE_KM = 0.2;

export interface FareEstimate {
  distanceKm: number;
  min: number;
  max: number;
}

function roundVnd(amount: number): number {
  return Math.max(ROUND_TO_VND, Math.round(amount / ROUND_TO_VND) * ROUND_TO_VND);
}

/** Price per seat for a given distance. Uses the system rate by default;
 *  pass `ratePerKm` to use the driver's actual configured rate from BE. */
export function farePerSeat(distanceKm: number, ratePerKm = COST_RATE_PER_KM): number {
  return roundVnd(distanceKm * ratePerKm);
}

/**
 * System-wide estimate for the passenger's own pickup → drop-off, independent
 * of any driver. Computed on-device (no network) once per search — the exact
 * per-driver fare is only calculated when a trip's detail is opened.
 */
export function estimateFare(origin: MapLocation, destination: MapLocation): FareEstimate | null {
  const distanceKm = estimateRoadDistanceMeters(origin, destination) / 1000;
  if (distanceKm < MIN_DISTANCE_KM) return null;

  const base = distanceKm * COST_RATE_PER_KM;
  return {
    distanceKm,
    min: roundVnd(base * (1 - ESTIMATE_SPREAD)),
    max: roundVnd(base * (1 + ESTIMATE_SPREAD)),
  };
}

export function formatVnd(amount?: number | null): string {
  if (amount === undefined || amount === null || Number.isNaN(amount)) return '0 đ';
  return `${amount.toLocaleString('vi-VN')} đ`;
}

/** "3.4 km" under 10 km, "12 km" above. */
export function formatKm(distanceKm: number): string {
  return `${distanceKm < 10 ? distanceKm.toFixed(1) : distanceKm.toFixed(0)} km`;
}

/** "40.000 – 55.000 đ" */
export function formatFareRange(estimate: FareEstimate): string {
  return `${estimate.min.toLocaleString('vi-VN')} – ${formatVnd(estimate.max)}`;
}
