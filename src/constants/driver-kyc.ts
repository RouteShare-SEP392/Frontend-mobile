import type { VehicleType } from '@/graphql/queries/driver.queries';

export interface LicenseClassOption {
  value: string;
  label: string;
}

/** Vietnamese driving licence classes accepted by the backend (`LicenseClass` enum). */
export const LICENSE_CLASSES: LicenseClassOption[] = [
  { value: 'A1', label: 'Hạng A1 (Mô tô 2 bánh 50cc - 175cc)' },
  { value: 'A2', label: 'Hạng A2 (Mô tô 2 bánh trên 175cc)' },
  { value: 'A', label: 'Hạng A (Mô tô 2 bánh, mẫu bằng mới)' },
  { value: 'B1', label: 'Hạng B1 (Ô tô số tự động đến 9 chỗ)' },
  { value: 'B2', label: 'Hạng B2 (Ô tô đến 9 chỗ, xe tải dưới 3.5T)' },
  { value: 'B', label: 'Hạng B (Ô tô đến 9 chỗ, mẫu bằng mới)' },
  { value: 'C', label: 'Hạng C (Xe tải trên 3.5T, ô tô đến 9 chỗ)' },
  { value: 'D', label: 'Hạng D (Ô tô chở người từ 10 - 30 chỗ)' },
  { value: 'E', label: 'Hạng E (Ô tô chở người trên 30 chỗ)' },
];

/** Mirrors the backend's `checkLicenseCompatibility` (vehicles.service.ts). */
export const MOTORBIKE_LICENSE_CLASSES = ['A1', 'A2', 'A'];
export const CAR_LICENSE_CLASSES = ['B1', 'B2', 'B', 'C', 'D', 'E'];

export interface VehicleTypeOption {
  id: VehicleType;
  label: string;
  /** Total seats including the driver — what the registration paper says. */
  defaultSeats: number;
  minSeats: number;
  maxSeats: number;
}

export const VEHICLE_TYPES: VehicleTypeOption[] = [
  { id: 'CAR_4_SEATS', label: 'Ô tô 4-5 chỗ', defaultSeats: 5, minSeats: 4, maxSeats: 5 },
  { id: 'CAR_7_SEATS', label: 'Ô tô 7 chỗ', defaultSeats: 7, minSeats: 6, maxSeats: 9 },
  { id: 'MOTORBIKE', label: 'Xe máy', defaultSeats: 2, minSeats: 2, maxSeats: 2 },
];

export const COMFORT_FEATURES = [
  'Điều hòa mát lạnh',
  'Wifi miễn phí',
  'Cáp sạc điện thoại',
  'Khoang hành lý rộng',
  'Không hút thuốc',
  'Nhạc theo yêu cầu',
  'Nước lọc miễn phí',
];

export const DEFAULT_COMFORT_FEATURES = ['Điều hòa mát lạnh', 'Không hút thuốc'];

/** CCCD gắn chip luôn có đúng 12 chữ số. */
export const IDENTITY_CARD_PATTERN = /^\d{12}$/;
