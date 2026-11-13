/**
 * Illustrative data for the dev-only prototype. AGENTS.md forbids fabricated
 * trips/bookings/balances in runtime UI, so this module must only be imported
 * from src/prototype and is always rendered under the "Dữ liệu minh họa" banner.
 */

export interface MockTrip {
  id: string;
  driver: string;
  rating: number;
  trustScore: number;
  vehicle: string;
  plate: string;
  from: string;
  to: string;
  pickup: string;
  dropoff: string;
  departAt: string;
  arriveAt: string;
  date: string;
  walkMeters: number;
  seatsLeft: number;
  price: number;
  matchScore: number;
}

export const TRIPS: MockTrip[] = [
  {
    id: 't1',
    driver: 'Nguyễn Minh Khoa',
    rating: 4.9,
    trustScore: 92,
    vehicle: 'Toyota Vios · Trắng',
    plate: '51H‑123.45',
    from: 'Thủ Đức',
    to: 'Quận 1',
    pickup: 'Ngã tư Thủ Đức',
    dropoff: 'Chợ Bến Thành',
    departAt: '07:15',
    arriveAt: '07:55',
    date: 'Thứ 2, 16/11',
    walkMeters: 180,
    seatsLeft: 2,
    price: 42000,
    matchScore: 96,
  },
  {
    id: 't2',
    driver: 'Trần Thu Hà',
    rating: 4.7,
    trustScore: 85,
    vehicle: 'Honda City · Xám',
    plate: '51G‑678.90',
    from: 'Thủ Đức',
    to: 'Quận 3',
    pickup: 'ĐH Sư phạm Kỹ thuật',
    dropoff: 'Hồ Con Rùa',
    departAt: '07:30',
    arriveAt: '08:15',
    date: 'Thứ 2, 16/11',
    walkMeters: 350,
    seatsLeft: 1,
    price: 38000,
    matchScore: 88,
  },
  {
    id: 't3',
    driver: 'Lê Quốc Bảo',
    rating: 4.8,
    trustScore: 90,
    vehicle: 'Honda Vision · Đỏ',
    plate: '59X1‑456.78',
    from: 'Dĩ An',
    to: 'Quận 1',
    pickup: 'Suối Tiên',
    dropoff: 'Nhà hát Thành phố',
    departAt: '07:45',
    arriveAt: '08:30',
    date: 'Thứ 2, 16/11',
    walkMeters: 420,
    seatsLeft: 1,
    price: 25000,
    matchScore: 81,
  },
];

export type BookingStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'ON_BOARD'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'REJECTED'
  | 'EXPIRED'
  | 'NO_SHOW';

export const BOOKING_STATUS_LABEL: Record<BookingStatus, string> = {
  PENDING: 'Chờ duyệt',
  CONFIRMED: 'Đã xác nhận',
  ON_BOARD: 'Đang trên xe',
  COMPLETED: 'Hoàn thành',
  CANCELLED: 'Đã hủy',
  REJECTED: 'Bị từ chối',
  EXPIRED: 'Hết hạn',
  NO_SHOW: 'Vắng mặt',
};

export interface MockBooking {
  id: string;
  trip: MockTrip;
  status: BookingStatus;
  seats: number;
}

export const BOOKINGS: MockBooking[] = [
  { id: 'b1', trip: TRIPS[0], status: 'PENDING', seats: 1 },
  { id: 'b2', trip: TRIPS[1], status: 'CONFIRMED', seats: 1 },
  { id: 'b3', trip: TRIPS[2], status: 'COMPLETED', seats: 1 },
  { id: 'b4', trip: TRIPS[0], status: 'CANCELLED', seats: 2 },
];

export interface MockPassenger {
  id: string;
  name: string;
  rating: number;
  trustScore: number;
  pickup: string;
  dropoff: string;
  seats: number;
  status: BookingStatus;
  fare: number;
}

export const PASSENGERS: MockPassenger[] = [
  {
    id: 'p1',
    name: 'Phạm Gia Huy',
    rating: 4.8,
    trustScore: 88,
    pickup: 'Ngã tư Thủ Đức',
    dropoff: 'Chợ Bến Thành',
    seats: 1,
    status: 'ON_BOARD',
    fare: 42000,
  },
  {
    id: 'p2',
    name: 'Võ Ngọc Anh',
    rating: 5,
    trustScore: 95,
    pickup: 'Cầu Sài Gòn',
    dropoff: 'Nhà thờ Đức Bà',
    seats: 1,
    status: 'CONFIRMED',
    fare: 28000,
  },
  {
    id: 'p3',
    name: 'Đặng Tuấn Kiệt',
    rating: 4.5,
    trustScore: 76,
    pickup: 'Thảo Điền',
    dropoff: 'Chợ Bến Thành',
    seats: 1,
    status: 'PENDING',
    fare: 31000,
  },
];

export interface MockTransaction {
  id: string;
  title: string;
  date: string;
  group: string;
  amount: number;
  status: 'Thành công' | 'Đang xử lý' | 'Thất bại';
}

export const TRANSACTIONS: MockTransaction[] = [
  {
    id: 'x1',
    title: 'Nạp tiền qua MoMo',
    date: '09:12',
    group: 'Hôm nay',
    amount: 200000,
    status: 'Thành công',
  },
  {
    id: 'x2',
    title: 'Thanh toán chuyến Thủ Đức → Q1',
    date: '07:58',
    group: 'Hôm nay',
    amount: -42000,
    status: 'Thành công',
  },
  {
    id: 'x3',
    title: 'Hoàn tiền chuyến bị hủy',
    date: '18:20',
    group: 'Hôm qua',
    amount: 38000,
    status: 'Thành công',
  },
  {
    id: 'x4',
    title: 'Rút về Vietcombank',
    date: '10:05',
    group: '12/11',
    amount: -150000,
    status: 'Đang xử lý',
  },
  {
    id: 'x5',
    title: 'Thu nhập chia sẻ chi phí',
    date: '08:40',
    group: '12/11',
    amount: 91800,
    status: 'Thành công',
  },
];

export const NOTIFICATIONS = [
  {
    id: 'n1',
    group: 'Hôm nay',
    title: 'Yêu cầu đặt chỗ đã được duyệt',
    body: 'Tài xế Trần Thu Hà đã xác nhận chuyến 07:30 ngày 16/11.',
    time: '08:02',
    unread: true,
    target: 'booking-detail',
  },
  {
    id: 'n2',
    group: 'Hôm nay',
    title: 'Có hành khách mới đi cùng chặng',
    body: 'Đặng Tuấn Kiệt muốn tham gia chặng Thảo Điền → Q1. Vui lòng phản hồi trong 10 phút.',
    time: '07:40',
    unread: true,
    target: 'corider-approval',
  },
  {
    id: 'n3',
    group: 'Hôm qua',
    title: 'Tài xế đổi giờ khởi hành',
    body: 'Chuyến 16/11 đổi từ 07:15 sang 07:45. Xác nhận trong 2 giờ.',
    time: '21:10',
    unread: false,
    target: 'time-change',
  },
  {
    id: 'n4',
    group: 'Hôm qua',
    title: 'Biểu phí đã cập nhật',
    body: 'Chi phí chặng của bạn giảm còn 36.000 đ do có thêm người đi cùng.',
    time: '19:30',
    unread: false,
    target: 'fare-breakdown',
  },
] as const;

export const CONVERSATIONS = [
  {
    id: 'c1',
    name: 'Nguyễn Minh Khoa',
    last: 'Mình đến điểm đón rồi nhé, áo xanh.',
    time: '07:12',
    unread: 2,
  },
  {
    id: 'c2',
    name: 'Trần Thu Hà',
    last: 'Cảm ơn bạn, hẹn mai gặp lại!',
    time: 'Hôm qua',
    unread: 0,
  },
] as const;

export const ME = {
  name: 'Trần Công Tâm',
  email: 'tam.tc@example.com',
  phone: '090 *** 1234',
  gender: 'Nam',
  dob: '12/05/2003',
  workplace: 'ĐH FPT TP.HCM',
  bio: 'Đi làm Thủ Đức ↔ Quận 1 mỗi ngày.',
  trustScore: 87,
  rating: 4.8,
  rides: 36,
  joined: '03/2026',
  id: 'RS-102938',
};

export const RECURRING_ROUTES = [
  {
    id: 'r1',
    name: 'Đi học',
    from: 'Thủ Đức',
    to: 'Quận 1',
    days: 'T2 · T3 · T4 · T5 · T6',
    window: '06:45 – 07:30',
  },
  {
    id: 'r2',
    name: 'Về nhà',
    from: 'Quận 1',
    to: 'Thủ Đức',
    days: 'T2 · T4 · T6',
    window: '17:30 – 18:30',
  },
];

export const CONTACTS = [
  { id: 'e1', name: 'Trần Văn Bình', relation: 'Bố', phone: '091 *** 5566' },
  { id: 'e2', name: 'Lê Thị Mai', relation: 'Bạn', phone: '093 *** 7788' },
];

export const VEHICLES = [
  {
    id: 'v1',
    type: 'Ô tô 4-5 chỗ',
    name: 'Toyota Vios · Trắng',
    plate: '51H‑123.45',
    status: 'Đã duyệt',
    active: true,
  },
  {
    id: 'v2',
    type: 'Xe máy (2 bánh)',
    name: 'Honda Vision · Đỏ',
    plate: '59X1‑456.78',
    status: 'Chờ duyệt cà-vẹt',
    active: false,
  },
];

export function formatVnd(amount: number): string {
  const sign = amount < 0 ? '-' : '';
  // Manual grouping: Hermes builds without full Intl would ignore 'vi-VN'.
  const digits = String(Math.abs(Math.round(amount))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}${digits} đ`;
}
