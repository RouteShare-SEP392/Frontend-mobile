export interface ActivePosition {
  latitude: number;
  longitude: number;
  accuracyMeters: number;
  sampledAt: string;
  bearing?: number | null;
}
export interface ActiveMilestone {
  id: string;
  type: string;
  label: string;
  latitude: number;
  longitude: number;
  routeMeters: number;
  appointment?: string | null;
  eta?: string | null;
  seats?: number | null;
  passengerName?: string | null;
  bookingId?: string | null;
}
export interface ActiveTripView {
  tripId: string;
  viewerId: string;
  role: 'DRIVER' | 'PASSENGER';
  bookingId?: string | null;
  status: string;
  actualStartedAt?: string;
  routePolyline?: string | null;
  position?: ActivePosition | null;
  positionQuality: string;
  milestones: ActiveMilestone[];
  pendingCount: number;
  viewerPollSeconds: number;
  uploadSeconds: number;
  stationarySeconds: number;
  gpsMaxAgeSeconds: number;
  distanceToNextMeters?: number | null;
}
