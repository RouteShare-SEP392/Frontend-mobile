import type { TripStop } from './trip';
export interface StopOption {
  stop: TripStop;
  distanceFromYouKm: number;
  pricePerSeat: number;
}
