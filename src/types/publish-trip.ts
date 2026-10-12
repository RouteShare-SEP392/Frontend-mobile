import type { GeoAddress } from './trip';
export interface PublishWaypointDraft {
  id: string;
  location: GeoAddress;
  departureIso?: string;
}
export interface PublishRouteLeg {
  sequenceOrder: number;
  distanceMeters: number;
  durationSeconds: number;
  polyline: string;
  points: { latitude: number; longitude: number }[];
}
export interface PublishRouteData {
  distanceMeters: number;
  distanceKm: number;
  durationSeconds: number;
  durationMinutes: number;
  polyline: string;
  points: { latitude: number; longitude: number }[];
  legs: PublishRouteLeg[];
  maxStopWaitMinutes: number;
}
export interface PublishScheduleStop {
  sequenceOrder: number;
  arrivalIso: string;
  departureIso: string;
}
export interface PublishSchedulePreview {
  stops: PublishScheduleStop[];
  waypointErrors: (string | undefined)[];
  estimatedArrivalIso: string | null;
  isValid: boolean;
}

export interface PublishBaseline {
  baselineRouteId: string;
  expiresAt: string;
  maxWaypointDistanceMeters: number;
  allowedAreaGeoJson: string;
  route: Omit<PublishRouteData, 'legs' | 'maxStopWaitMinutes'>;
}
