import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { VehicleStep } from '../components/publish/vehicle-step';
import type { usePublishTrip } from '../hooks/use-publish-trip';
import type { VehicleItem } from '../graphql/queries/driver.queries';

const vehicle: VehicleItem = {
  id: 'demo',
  make: 'Toyota',
  model: 'Vios',
  color: 'Trắng',
  plateNumber: 'DEMO',
  vehicleType: 'CAR_4_SEATS',
  seatCapacity: 5,
  verificationStatus: 'APPROVED',
  isActive: true,
};
function wizard(overrides: Partial<ReturnType<typeof usePublishTrip>> = {}) {
  return {
    approvedVehicles: [vehicle],
    selectedVehicle: vehicle,
    selectedVehicleId: vehicle.id,
    loadingVehicles: false,
    seatsOffered: 4,
    luggageAllowed: 'MEDIUM',
    isInstantBooking: false,
    setSelectedVehicleId: jest.fn(),
    setSeatsOffered: jest.fn(),
    setLuggageAllowed: jest.fn(),
    setIsInstantBooking: jest.fn(),
    setCurrentStep: jest.fn(),
    ...overrides,
  } as ReturnType<typeof usePublishTrip>;
}
it('renders a loaded vehicle and permits proceeding without exceeding seat capacity', async () => {
  const w = wizard();
  const screen = await render(<VehicleStep wizard={w} onAddVehicle={jest.fn()} />);
  expect(screen.getByText('Toyota Vios ✓')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Tăng số ghế'));
  expect(w.setSeatsOffered).toHaveBeenCalledWith(4);
  await fireEvent.press(screen.getByText('Tiếp tục: Chọn lộ trình →'));
  expect(w.setCurrentStep).toHaveBeenCalledWith(2);
});
it('does not proceed when there is no approved vehicle', async () => {
  const w = wizard({ approvedVehicles: [], selectedVehicle: undefined });
  const screen = await render(<VehicleStep wizard={w} onAddVehicle={jest.fn()} />);
  await fireEvent.press(screen.getByText('Tiếp tục: Chọn lộ trình →'));
  expect(w.setCurrentStep).not.toHaveBeenCalled();
});
it('only offers small or no luggage for a motorbike', async () => {
  const bike = { ...vehicle, vehicleType: 'MOTORBIKE' as const, seatCapacity: 2 };
  const screen = await render(
    <VehicleStep
      wizard={wizard({ selectedVehicle: bike, approvedVehicles: [bike], luggageAllowed: 'SMALL' })}
      onAddVehicle={jest.fn()}
    />,
  );
  expect(screen.getByText('Balo nhỏ')).toBeTruthy();
  expect(screen.queryByText('Vali vừa')).toBeNull();
  expect(screen.queryByText('Vali lớn')).toBeNull();
});
