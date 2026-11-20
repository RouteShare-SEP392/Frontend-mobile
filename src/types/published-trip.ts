export interface PublishedTripStop {
  id: string;
  sequenceOrder: number;
  stopName: string;
  stopAddress: string;
  stopType: string;
}

export type PublishedTripStatus =
  'DRAFT' | 'PUBLISHED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'EXPIRED';

export interface PublishedTrip {
  historyNetCollectedAmount?: string | null;
  recurringTemplateId?: string | null;
  id: string;
  departureTime: string;
  estimatedArrivalTime: string;
  actualStartedAt?: string | null;
  actualCompletedAt?: string | null;
  totalSeatsOffered: number;
  availableSeats: number;
  totalDistanceKm: number;
  totalDurationMinutes: number;
  status: PublishedTripStatus;
  cancellationReason?: string | null;
  vehicle?: {
    id: string;
    make: string;
    model: string;
    plateNumber: string;
    vehicleType?: string;
    color?: string;
    photoUrl?: string;
  };
  stops: PublishedTripStop[];
  pricing?: {
    id: string;
    baseCostPerKm: number;
    totalEstimatedFare: number;
  };
}
