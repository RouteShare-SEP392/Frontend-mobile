export type NoRestPolicy = 'ALONG_ROUTE_V1' | 'ENDPOINTS_ONLY_V1';
export type BookingPointPolicy = NoRestPolicy | 'PUBLISHED_STOPS_V1';

export function meetingModeLabel(policy?: BookingPointPolicy | null) {
  switch (policy) {
    case 'ENDPOINTS_ONLY_V1':
      return 'Chỉ đi trọn tuyến';
    case 'PUBLISHED_STOPS_V1':
      return 'Theo điểm dừng';
    default:
      return 'Dọc lộ trình';
  }
}
