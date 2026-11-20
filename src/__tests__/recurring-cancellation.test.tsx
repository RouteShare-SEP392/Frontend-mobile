import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { RecurringCancellationReview } from '@/components/recurring/recurring-cancellation-review';
it('submits only explicitly selected reviewed eligible bookings and shows mixed actual outcomes', async () => {
  const submit = jest.fn().mockResolvedValue(undefined);
  const preview = {
    enrollmentId: 'e',
    previewToken: 'proof',
    bookings: [
      { bookingId: 'a', localDate: '2026-11-12', eligible: true },
      { bookingId: 'b', localDate: '2026-11-13', eligible: true },
      {
        bookingId: 'boarded',
        localDate: '2026-11-14',
        eligible: false,
        reason: 'Khách đã lên xe.',
      },
    ],
  };
  const view = await render(
    <RecurringCancellationReview preview={preview} onSubmit={submit} busy={false} result={null} />,
  );
  await fireEvent.press(view.getByRole('checkbox', { name: 'Hủy ngày 12 Th11 2026' }));
  await fireEvent.press(view.getByRole('button', { name: 'Dừng và hủy các chuyến đã chọn' }));
  await waitFor(() => expect(submit).toHaveBeenCalledWith(['a']));
  await view.rerender(
    <RecurringCancellationReview
      preview={preview}
      onSubmit={submit}
      busy={false}
      result={{
        enrollmentId: 'e',
        stopped: true,
        outcomes: [
          { bookingId: 'a', state: 'CANCELLED' },
          { bookingId: 'b', state: 'PRESERVED', reason: 'Khách đã lên xe.' },
        ],
      }}
    />,
  );
  expect(view.getByText(/Đã dừng đăng ký/)).toBeTruthy();
  expect(view.getByText(/Khách đã lên xe/)).toBeTruthy();
});
