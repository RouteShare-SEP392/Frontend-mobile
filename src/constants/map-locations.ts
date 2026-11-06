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

/** Quần đảo Hoàng Sa — theo phạm vi hành chính Việt Nam (TP. Đà Nẵng) */
export const HOANG_SA: MapLocation = {
  label: 'Quần đảo Hoàng Sa, Đà Nẵng, Việt Nam',
  latitude: 16.833,
  longitude: 112.333,
};

/** Quần đảo Trường Sa — theo phạm vi hành chính Việt Nam (Khánh Hòa) */
export const TRUONG_SA: MapLocation = {
  label: 'Quần đảo Trường Sa, Khánh Hòa, Việt Nam',
  latitude: 8.643,
  longitude: 111.923,
};

export interface VietnamTerritoryIsland extends MapLocation {
  id: string;
  shortLabel: string;
}

/** Nhãn chủ quyền hiển thị trên bản đồ Việt Nam */
export const VIETNAM_TERRITORY_ISLANDS: VietnamTerritoryIsland[] = [
  {
    id: 'hoang-sa',
    label: HOANG_SA.label,
    shortLabel: 'Quần đảo Hoàng Sa',
    latitude: HOANG_SA.latitude,
    longitude: HOANG_SA.longitude,
  },
  {
    id: 'truong-sa',
    label: TRUONG_SA.label,
    shortLabel: 'Quần đảo Trường Sa',
    latitude: TRUONG_SA.latitude,
    longitude: TRUONG_SA.longitude,
  },
];

/** Nhà Văn hóa Sinh viên TP.HCM, cơ sở Khu đô thị ĐHQG. */
export const STUDENT_CULTURAL_HOUSE: MapLocation = {
  label: 'Nhà Văn hóa Sinh viên TP.HCM - Cơ sở Thủ Đức',
  latitude: 10.87534,
  longitude: 106.80003,
};
