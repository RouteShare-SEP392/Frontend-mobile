import {
  ACCOUNT_LOCK_PENDING_MESSAGE,
  isAccountLockPending,
  isDefinitiveTripRejection,
  publishTripError,
  tripRouteError,
} from '@/lib/publish-trip-errors';
it('requests route confirmation again for an expired/replaced reference', () => {
  expect(
    tripRouteError({
      errors: [{ message: 'Tuyến tham chiếu đã hết hiệu lực. Vui lòng xác nhận lại tuyến.' }],
    }).baselineInvalid,
  ).toBe(true);
});

it.each(['errors', 'graphQLErrors'])('preserves a safe suspension rejection from %s', (key) => {
  const message =
    'Tài khoản tài xế của bạn đang bị tạm khóa quyền tạo chuyến đến 20:32:42 27/10/2026 do vi phạm quy chế hoạt động.';
  expect(publishTripError({ [key]: [{ message }] })).toMatchObject({
    message,
    baselineInvalid: false,
  });
});

it.each([
  'Bạn đã hết điểm tuân thủ tài xế và chưa thể đăng chuyến mới. Xem Lịch sử vi phạm.',
  'Tài khoản đang chờ khoá nên không thể tạo chuyến, nhận khách hoặc đặt chỗ mới.',
])('tells a penalized driver the real reason: %s', (message) => {
  const error = { errors: [{ message }] };
  expect(publishTripError(error).message).toBe(message);
  expect(isDefinitiveTripRejection(error)).toBe(true);
});

it('separates a pending lock from other refused passenger requests', () => {
  expect(isAccountLockPending({ errors: [{ message: ACCOUNT_LOCK_PENDING_MESSAGE }] })).toBe(true);
  expect(isAccountLockPending(new Error('Không đủ ghế'))).toBe(false);
});

it('masks internal details even when they follow a business error prefix', () => {
  const message =
    'Tài khoản tài xế của bạn đang bị tạm khóa quyền tạo chuyến đến SELECT secret do vi phạm quy chế hoạt động.';
  expect(publishTripError({ errors: [{ message }] }).message).not.toContain('secret');
  expect(publishTripError(new Error('SQL constraint failure')).message).not.toContain('SQL');
});
it('keeps the actionable owned distance error and masks arbitrary upstream text', () => {
  const message = 'Điểm dừng 1 cách tuyến khoảng 1300 m, vượt giới hạn 1000 m. Vui lòng chọn lại.';
  expect(tripRouteError({ errors: [{ message }] }).message).toBe(message);
  expect(tripRouteError(new Error('secret SQL')).message).not.toContain('SQL');
});
