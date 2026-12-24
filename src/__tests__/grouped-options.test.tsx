import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { TripOptionGroup } from '@/components/results/trip-option-row';
import { mergeOptions } from '@/lib/grouped-options';
const at = (m: number) => new Date(Date.UTC(2030, 0, 1, 0, m)).toISOString();
const row = (id: string, min: number) =>
  ({
    id: 't',
    driver: { name: 'An' },
    vehicleType: 'MOTORBIKE',
    nearestPickup: { label: id, distanceKm: 1 },
    meetingDropoff: 'B',
    availableSeats: 2,
    pickupWalk: { seconds: 480, meters: 600 },
    dropoffAccessDistanceKm: 0,
    match: {
      plannedPickupTime: at(min),
      plannedDropoffTime: at(75),
      pickupTripLegId: id,
      dropoffTripLegId: 'b',
      pickupFraction: '0',
      dropoffFraction: '1',
    },
  }) as any;
it('expands one group and opens the exact late option without booking', async () => {
  const options = [row('A', 55), row('C', 49)],
    preview = jest.fn(),
    open = jest.fn();
  function Group() {
    const [expanded, set] = React.useState(false);
    return (
      <TripOptionGroup
        trip={{ ...options[0], options }}
        expanded={expanded}
        toggle={() => set(!expanded)}
        now={Date.parse(at(44))}
        onPreview={preview}
        onOpen={open}
      />
    );
  }
  const v = await render(<Group />);
  expect(v.queryByText(/Có thể trễ/)).toBeNull();
  await fireEvent.press(v.getByText('Xem thêm 1 phương án'));
  await fireEvent.press(v.getByText('Có thể trễ 3 phút'));
  expect(preview).toHaveBeenCalledWith(options[1]);
  expect(open).not.toHaveBeenCalled();
  await fireEvent.press(v.getAllByText('Kiểm tra giá ›')[1]);
  expect(open).toHaveBeenCalledWith('t', options[1]);
});
it('keeps a fresh fare for a selected pair and never substitutes another one', () => {
  const selected = { ...row('A', 55).match, estimatedTotalAmount: '12500' };
  const fresh = { ...selected, estimatedTotalAmount: '17000' };
  expect(mergeOptions([fresh], selected, 1).rows[0].estimatedTotalAmount).toBe('17000');
  expect(mergeOptions([row('C', 49).match], selected, 1).missing).toBe(true);
});

it('keeps the recommendation on the original suggestion after another option is promoted', async () => {
  const options = [
    { ...row('C', 49), suggestionRank: 1 },
    { ...row('A', 55), suggestionRank: 0 },
  ];
  const props = {
    trip: { ...options[0], options },
    toggle: jest.fn(),
    now: Date.parse(at(10)),
    onOpen: jest.fn(),
  };
  const v = await render(<TripOptionGroup {...props} expanded={false} />);
  expect(v.queryByText('Đề xuất')).toBeNull();
  await v.rerender(<TripOptionGroup {...props} expanded />);
  expect(v.getByText('Đề xuất')).toBeTruthy();
});
