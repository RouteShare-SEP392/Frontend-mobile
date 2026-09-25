import { BookingStatus } from '@/types';
import { BookingDriver, MyBooking } from '@/types/booking';

// Dates are relative to "now" so upcoming trips always stay upcoming.
function atDay(daysFromToday: number, time: string): string {
  const [h, m] = time.split(':').map(Number);
  const now = new Date();
  return new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + daysFromToday,
    h,
    m,
  ).toISOString();
}

const QUOC_HUY: BookingDriver = {
  id: 'driver-1',
  name: 'Quốc Huy',
  initials: 'QH',
  rating: 4.8,
  vehicleLabel: 'Honda City · Trắng',
  vehiclePlate: '51G-119.02',
};

const NGUYEN_MINH: BookingDriver = {
  id: 'driver-2',
  name: 'Nguyễn Minh',
  initials: 'NM',
  rating: 4.7,
  vehicleLabel: 'Mazda 3 · Đỏ',
  vehiclePlate: '51F-882.10',
};

const TRAN_HUNG: BookingDriver = {
  id: 'driver-3',
  name: 'Trần Hùng',
  initials: 'TH',
  rating: 4.6,
  vehicleLabel: 'Kia Morning · Bạc',
  vehiclePlate: '59A-334.71',
};

const LE_THAO: BookingDriver = {
  id: 'driver-4',
  name: 'Lê Thảo',
  initials: 'LT',
  rating: 4.9,
  vehicleLabel: 'Toyota Vios · Đen',
  vehiclePlate: '51H-203.45',
};

const FPT = 'FPT University HCMC';
const BEN_THANH = 'Chợ Bến Thành, Q.1';
const BITEXCO = 'Bitexco Financial Tower, Q.1';
const VINHOMES = 'Vinhomes Grand Park, TP. Thủ Đức';
const TSN = 'Sân bay Tân Sơn Nhất (Ga quốc nội)';

/** Nearest first. */
export const MOCK_UPCOMING_BOOKINGS: MyBooking[] = [
  {
    id: 'bk-101',
    tripCode: '#RS-4821',
    status: BookingStatus.CONFIRMED,
    departureAt: atDay(1, '07:30'),
    originLabel: FPT,
    destinationLabel: BEN_THANH,
    pickupNote: 'Trạm xe buýt trước cổng chính',
    driver: QUOC_HUY,
    seats: 1,
    totalPrice: 45000,
    conversationId: 'conv-1',
  },
  {
    id: 'bk-102',
    tripCode: '#RS-4830',
    status: BookingStatus.PENDING,
    departureAt: atDay(2, '17:30'),
    originLabel: BITEXCO,
    destinationLabel: VINHOMES,
    driver: NGUYEN_MINH,
    seats: 1,
    totalPrice: 62000,
    conversationId: 'conv-2',
  },
  {
    id: 'bk-103',
    tripCode: '#RS-4835',
    status: BookingStatus.CONFIRMED,
    departureAt: atDay(5, '06:45'),
    originLabel: VINHOMES,
    destinationLabel: TSN,
    pickupNote: 'Sảnh tòa S1',
    driver: LE_THAO,
    seats: 2,
    totalPrice: 196000,
    conversationId: 'conv-3',
  },
];

/** Most recent first. */
export const MOCK_BOOKING_HISTORY: MyBooking[] = [
  {
    id: 'bk-090',
    tripCode: '#RS-4790',
    status: BookingStatus.COMPLETED,
    departureAt: atDay(-1, '07:30'),
    originLabel: FPT,
    destinationLabel: BEN_THANH,
    driver: QUOC_HUY,
    seats: 1,
    totalPrice: 45000,
    myRating: 5,
  },
  {
    id: 'bk-085',
    tripCode: '#RS-4772',
    status: BookingStatus.COMPLETED,
    departureAt: atDay(-3, '17:45'),
    originLabel: BITEXCO,
    destinationLabel: VINHOMES,
    driver: TRAN_HUNG,
    seats: 1,
    totalPrice: 60000,
    conversationId: 'conv-4',
  },
  {
    id: 'bk-080',
    tripCode: '#RS-4751',
    status: BookingStatus.CANCELLED,
    departureAt: atDay(-6, '08:00'),
    originLabel: VINHOMES,
    destinationLabel: BITEXCO,
    driver: NGUYEN_MINH,
    seats: 1,
    totalPrice: 58000,
    endedReason: 'Bạn đã hủy chuyến',
  },
  {
    id: 'bk-075',
    tripCode: '#RS-4733',
    status: BookingStatus.REJECTED,
    departureAt: atDay(-8, '18:00'),
    originLabel: BEN_THANH,
    destinationLabel: FPT,
    driver: TRAN_HUNG,
    seats: 2,
    totalPrice: 90000,
    endedReason: 'Tài xế đã đủ chỗ',
  },
  {
    id: 'bk-070',
    tripCode: '#RS-4710',
    status: BookingStatus.COMPLETED,
    departureAt: atDay(-12, '05:30'),
    originLabel: VINHOMES,
    destinationLabel: TSN,
    driver: LE_THAO,
    seats: 1,
    totalPrice: 98000,
    myRating: 4,
  },
];
