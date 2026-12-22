import type { VehicleType } from '@/types';

export interface GoongMapMarker {
  variant?:
    | 'pin'
    | 'user'
    | 'vehicle'
    | 'navigation'
    | 'itinerary'
    | 'rest-dot'
    | 'requested-dot'
    | 'driver-pickup'
    | 'driver-dropoff'
    | 'driver-mixed-stop';
  customStopDetails?: boolean;
  hideRestConnector?: boolean;
  compact?: boolean;
  bearing?: number;
  vehicleType?: VehicleType | null;
  accuracyMeters?: number;
  id?: string;
  latitude: number;
  longitude: number;
  color: string;
  label?: string;
  role?: 'origin' | 'destination' | 'waypoint';
  title?: string;
  icon?: 'pickup' | 'dropoff' | 'rest';
  detail?: string;
}

export interface GoongCoordinate {
  latitude: number;
  longitude: number;
}
export interface GoongCameraState {
  center: GoongCoordinate;
  zoom: number;
}
export interface GoongCameraRequest extends GoongCameraState {
  bounds?: [number, number, number, number];
  bearing?: number;
  id: number;
}
export interface GoongRoutePreview {
  polyline: GoongCoordinate[];
  distanceMeters: number;
  durationSeconds: number;
}
export interface GoongMapProps {
  showMapControls?: boolean;
  controlsTopInset?: number;
  allowedArea?: import('geojson').Feature<
    import('geojson').Polygon | import('geojson').MultiPolygon
  >;
  proximityLine?: GoongCoordinate[];
  onPickerPositionChange?: (point: GoongCoordinate) => void;
  height?: number;
  center: GoongCoordinate;
  zoom?: number;
  markers?: GoongMapMarker[];
  polyline?: GoongCoordinate[];
  routeColor?: string;
  /** Optional saved whole-trip geometry, drawn in grey behind the passenger segment. */
  contextPolyline?: GoongCoordinate[];
  accessLines?: GoongCoordinate[][];
  /** Bounds only; does not change the visible route geometry. */
  fitPoints?: GoongCoordinate[];
  onMarkerPress?: (marker: GoongMapMarker) => void;
  interactive?: boolean;
  fitPadding?: { top?: number; right?: number; bottom?: number; left?: number };
  maxZoom?: number;
  isEstimatedRoute?: boolean;
  mapVariant?: 'preview' | 'full';
  onFollowingUserChange?: (following: boolean) => void;
  onLocateUser?: (position: GoongCoordinate) => void;
  locationEnabled?: boolean;
  onMapPress?: (latitude: number, longitude: number) => void;
  onCameraIdle?: (state: GoongCameraState) => void;
  onCameraMove?: () => void;
  /** Zoom originating from a map gesture, not from an imperative camera update. */
  onUserZoom?: () => void;
  androidFrameRateLimit?: 30 | 60;
  mapStyleDetail?: 'full';
  cameraRequest?: GoongCameraRequest;
  /** Picker manages the camera; preview auto-fits route bounds. */
  cameraMode?: 'route' | 'picker';
  style?: import('react-native').ViewStyle;
}

export interface WaypointRouteContext {
  displayPoints?: GoongCoordinate[];
  pinLabel?: string;
  baselineRouteId: string;
  points: GoongCoordinate[];
  allowedAreaGeoJson: string;
  maxWaypointDistanceMeters: number;
  markers: GoongMapMarker[];
}
