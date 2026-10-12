import { tripRouteError } from '@/lib/publish-trip-errors';
it('requests route confirmation again for an expired/replaced reference', () => {
  expect(
    tripRouteError({
      errors: [{ message: 'Tuyến tham chiếu đã hết hiệu lực. Vui lòng xác nhận lại tuyến.' }],
    }).baselineInvalid,
  ).toBe(true);
});
it('keeps the actionable owned distance error and masks arbitrary upstream text', () => {
  const message = 'Điểm dừng 1 cách tuyến khoảng 1300 m, vượt giới hạn 1000 m. Vui lòng chọn lại.';
  expect(tripRouteError({ errors: [{ message }] }).message).toBe(message);
  expect(tripRouteError(new Error('secret SQL')).message).not.toContain('SQL');
});
