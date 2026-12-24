import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { MeetingStopPicker } from '@/components/booking/meeting-stop-picker';

function option(a: string, b: string) {
  return {
    pickupStopId: a,
    dropoffStopId: b,
    pickupTripLegId: a,
    dropoffTripLegId: b,
    pickupFraction: '0',
    dropoffFraction: '1',
    pickupMeetingLabel: 'Đón ' + a,
    dropoffMeetingLabel: 'Trả ' + b,
    plannedPickupTime: '2030-01-01T00:30:00Z',
    plannedDropoffTime: '2030-01-01T01:00:00Z',
    availableSeatsOnSegment: 2,
  };
}
it('requires explicit replacement of an incompatible end and keeps the selected fourth stop', async () => {
  const apply = jest.fn();
  const screen = await render(
    <MeetingStopPicker
      preview={{
        meetingStopSuggestionLimit: 3,
        pickupStopId: 'A',
        dropoffStopId: 'E',
        stopOptions: [option('A', 'E'), option('B', 'E'), option('C', 'E'), option('D', 'F')],
      }}
      onApply={apply}
      onClose={jest.fn()}
    />,
  );
  expect(screen.queryByText('Đón D')).toBeNull();
  await fireEvent.press(screen.getByText('Xem tất cả điểm hợp lệ'));
  await fireEvent.press(screen.getByText('Đón D'));
  await fireEvent.press(screen.getByText('Thu gọn'));
  expect(screen.getByText('Đón D')).toBeTruthy();
  expect(screen.queryByText('Trả E')).toBeNull();
  await fireEvent.press(screen.getByText('Áp dụng và xem giá'));
  expect(apply).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByText('Trả F'));
  await fireEvent.press(screen.getByText('Áp dụng và xem giá'));
  expect(apply).toHaveBeenCalledWith(option('D', 'F'));
});

it('shows the fourth stop immediately when opened from all options', async () => {
  const v = await render(
    <MeetingStopPicker
      initiallyExpanded
      preview={{
        meetingStopSuggestionLimit: 3,
        stopOptions: ['A', 'B', 'C', 'D'].map((id) => option(id, 'E')),
      }}
      onApply={jest.fn()}
      onClose={jest.fn()}
    />,
  );
  expect(v.getByText('Đón D')).toBeTruthy();
});
