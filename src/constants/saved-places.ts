import { MapLocation } from '@/constants/map-locations';

export type SavedPlaceKind = 'home' | 'work';

export interface SavedPlace {
  id: string;
  kind: SavedPlaceKind;
  name: string;
  location: MapLocation;
}

// Mock data — no saved-places API exists yet. Shown as quick chips on Home
// and in the location picker.
export const SAVED_PLACES: SavedPlace[] = [
  {
    id: 'home',
    kind: 'home',
    name: 'Nhà',
    location: {
      label: 'Vinhomes Grand Park, TP. Thủ Đức',
      latitude: 10.842912,
      longitude: 106.838402,
    },
  },
  {
    id: 'work',
    kind: 'work',
    name: 'Công ty',
    location: {
      label: 'Bitexco Financial Tower, Q.1',
      latitude: 10.771648,
      longitude: 106.704362,
    },
  },
];
