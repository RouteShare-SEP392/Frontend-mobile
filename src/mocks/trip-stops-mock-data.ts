import { TripStop } from '@/types/trip';

// Detail-only data: the results list never carries stops or prices. When the
// API exists this is one query per opened trip (stops + precomputed pricing).

interface StopTemplate {
  id: string;
  label: string;
  latitude: number;
  longitude: number;
}

const FPT: StopTemplate = {
  id: 'fpt',
  label: 'ĐH FPT HCMC (cổng chính)',
  latitude: 10.841128,
  longitude: 106.809764,
};
const THU_DUC: StopTemplate = {
  id: 'thu-duc',
  label: 'Ngã tư Thủ Đức',
  latitude: 10.8494,
  longitude: 106.7739,
};
const THAO_DIEN: StopTemplate = {
  id: 'thao-dien',
  label: 'Vincom Thảo Điền',
  latitude: 10.8027,
  longitude: 106.74,
};
const CAU_SG: StopTemplate = {
  id: 'cau-sg',
  label: 'Chân cầu Sài Gòn (Bình Thạnh)',
  latitude: 10.7985,
  longitude: 106.727,
};
const HANG_XANH: StopTemplate = {
  id: 'hang-xanh',
  label: 'Ngã tư Hàng Xanh',
  latitude: 10.8016,
  longitude: 106.711,
};
const THAO_CAM_VIEN: StopTemplate = {
  id: 'thao-cam-vien',
  label: 'Thảo Cầm Viên',
  latitude: 10.7876,
  longitude: 106.705,
};
const BEN_THANH: StopTemplate = {
  id: 'ben-thanh',
  label: 'Chợ Bến Thành, Q.1',
  latitude: 10.772516,
  longitude: 106.698047,
};
const HO_CON_RUA: StopTemplate = {
  id: 'ho-con-rua',
  label: 'Hồ Con Rùa, Q.3',
  latitude: 10.7827,
  longitude: 106.6958,
};
const NGUYEN_HUE: StopTemplate = {
  id: 'nguyen-hue',
  label: 'Phố đi bộ Nguyễn Huệ',
  latitude: 10.774,
  longitude: 106.7038,
};

function addMinutes(time: string, minutes: number): string {
  const [h, m] = time.split(':').map(Number);
  const total = h * 60 + m + minutes;
  return `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

/** [stop, minutes after departure, km from driver's origin] */
function buildStops(departure: string, route: [StopTemplate, number, number][]): TripStop[] {
  return route.map(([stop, minutes, km]) => ({
    ...stop,
    time: addMinutes(departure, minutes),
    distanceFromStartKm: km,
  }));
}

const TRIP_STOPS: Record<string, TripStop[]> = {
  'trip-1': buildStops('07:30', [
    [FPT, 0, 0],
    [THU_DUC, 12, 4.6],
    [CAU_SG, 30, 11.8],
    [THAO_CAM_VIEN, 42, 15.1],
    [BEN_THANH, 55, 17.9],
  ]),
  'trip-2': buildStops('07:45', [
    [FPT, 0, 0],
    [THU_DUC, 12, 4.6],
    [HANG_XANH, 35, 12.9],
    [HO_CON_RUA, 50, 16.4],
  ]),
  'trip-3': buildStops('08:00', [
    [FPT, 0, 0],
    [THAO_DIEN, 25, 10.2],
    [CAU_SG, 30, 12.0],
    [NGUYEN_HUE, 48, 17.6],
  ]),
};

export function getMockTripStops(tripId: string): TripStop[] {
  return TRIP_STOPS[tripId] ?? TRIP_STOPS['trip-1'];
}
