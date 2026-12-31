import { mapEditInput, matchesEditedPassage } from '@/lib/meeting-point-edit';

const preview = {
  pickupTripLegId: 'leg',
  pickupFraction: '0.15',
  pickupLatitude: 10,
  pickupLongitude: 106,
  dropoffTripLegId: 'leg',
  dropoffFraction: '0.6',
  dropoffLatitude: 11,
  dropoffLongitude: 107,
};
it('keeps the other point and the original addresses across consecutive edits', () => {
  const first = mapEditInput(preview, 'pickup', { latitude: 10.2, longitude: 106.2 });
  expect(first.selectedPickup.latitude).toBe(10.2);
  expect(first.selectedDropoff).toEqual({ latitude: 11, longitude: 107 });
  const moved = {
    ...preview,
    pickupFraction: '0.20',
    pickupLatitude: 10.2,
    pickupLongitude: 106.2,
  };
  expect(matchesEditedPassage(preview, moved, 'pickup')).toBe(true);
  expect(matchesEditedPassage(preview, { ...moved, dropoffFraction: '0.8' }, 'pickup')).toBe(false);
  expect(matchesEditedPassage(preview, { ...moved, pickupTripLegId: 'other' }, 'pickup')).toBe(
    false,
  );
  expect(matchesEditedPassage(preview, { ...moved, pickupFraction: '0.8' }, 'pickup')).toBe(false);
  expect(
    mapEditInput(moved, 'dropoff', { latitude: 10.9, longitude: 106.9 }).selectedPickup,
  ).toEqual(first.selectedPickup);
});
