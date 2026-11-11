import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { RecurringEnrollmentForm } from '@/components/recurring/recurring-enrollment-form';
const scope = {
  weekdays: [1, 3],
  seatsBooked: 2,
  pickup: { latitude: 10.8, longitude: 106.8 },
  dropoff: { latitude: 10.9, longitude: 106.9 },
  pickupLabel: 'A',
  dropoffLabel: 'B',
  pickupWindowStart: '08:00',
  pickupWindowEnd: '08:30',
  maxCostPerKm: '1500',
};
it('requires explicit consent and sends the reviewed scope without default automatic follow', async () => {
  const submit = jest.fn().mockResolvedValue(undefined);
  const view = await render(
    <RecurringEnrollmentForm
      initialScope={scope}
      availableWeekdays={[1, 3, 5]}
      onSubmit={submit}
      busy={false}
    />,
  );
  await fireEvent.press(view.getByRole('button', { name: 'Gửi đăng ký định kỳ' }));
  expect(submit).not.toHaveBeenCalled();
  await fireEvent.press(
    view.getByRole('checkbox', { name: 'Tôi đồng ý đăng ký định kỳ trong phạm vi trên' }),
  );
  await fireEvent.press(view.getByRole('button', { name: 'Gửi đăng ký định kỳ' }));
  await waitFor(() => expect(submit).toHaveBeenCalledWith({ mode: 'REMIND_TO_BOOK', scope }));
});
