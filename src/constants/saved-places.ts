import { MapLocation } from '@/constants/map-locations';

export type SavedPlaceKind = 'home' | 'work';

export interface SavedPlace {
  id: string;
  kind: SavedPlaceKind;
  name: string;
  location: MapLocation;
}

export const SAVED_PLACES: SavedPlace[] = [];
