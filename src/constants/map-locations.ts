export interface MapLocation {
  label: string;
  latitude: number;
  longitude: number;
}

/** FPT University HCMC (Q.9) */
export const FPT_HCMC: MapLocation = {
  label: 'FPT University HCMC',
  latitude: 10.841128,
  longitude: 106.809764,
};

/** Chợ Bến Thành, Q.1 */
export const BEN_THANH_MARKET: MapLocation = {
  label: 'Chợ Bến Thành, Q.1',
  latitude: 10.772516,
  longitude: 106.698047,
};

/** Default demo route for trip search UI */
export const DEFAULT_ROUTE = {
  origin: FPT_HCMC,
  destination: BEN_THANH_MARKET,
};

/** Default map view — covers Vietnam */
export const VIETNAM_REGION = {
  latitude: 16.047079,
  longitude: 108.20623,
  latitudeDelta: 18,
  longitudeDelta: 12,
};

/** Ho Chi Minh City metro area */
export const HCMC_REGION = {
  latitude: 10.823099,
  longitude: 106.629664,
  latitudeDelta: 0.45,
  longitudeDelta: 0.45,
};
