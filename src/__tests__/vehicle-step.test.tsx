import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { VehicleStep, VehicleStepFooter } from '../components/publish/vehicle-step';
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
  const w = wizard({ seatsOffered: 3 });
  const screen = await render(<VehicleStep wizard={w} onAddVehicle={jest.fn()} />);
  expect(screen.getByText('Toyota Vios')).toBeTruthy();
  expect(screen.getByText('DEMO · 5 chỗ')).toBeTruthy();
  expect(screen.getByText('Không bao gồm ghế tài xế')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Tăng số ghế'));
  expect(w.setSeatsOffered).toHaveBeenCalledWith(4);
  const footer = await render(<VehicleStepFooter wizard={w} />);
  await fireEvent.press(footer.getByText('Tiếp tục: Chọn lộ trình'));
  expect(w.setCurrentStep).toHaveBeenCalledWith(2);
});
it('disables the seat stepper at its limits', async () => {
  const w = wizard({ seatsOffered: 4 });
  const screen = await render(<VehicleStep wizard={w} onAddVehicle={jest.fn()} />);
  expect(screen.getByLabelText('Tăng số ghế').props.accessibilityState).toMatchObject({
    disabled: true,
  });
  await fireEvent.press(screen.getByLabelText('Tăng số ghế'));
  expect(w.setSeatsOffered).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByLabelText('Giảm số ghế'));
  expect(w.setSeatsOffered).toHaveBeenCalledWith(3);
});
it('selects a vehicle by pressing its card', async () => {
  const other = {
    ...vehicle,
    id: 'bike',
    make: 'Honda',
    model: 'Air Blade',
    plateNumber: '59X3-67890',
    vehicleType: 'MOTORBIKE' as const,
    seatCapacity: 2,
  };
  const w = wizard({ approvedVehicles: [vehicle, other] });
  const screen = await render(<VehicleStep wizard={w} onAddVehicle={jest.fn()} />);
  await fireEvent.press(screen.getByText('Honda Air Blade'));
  expect(w.setSelectedVehicleId).toHaveBeenCalledWith('bike');
});
it('does not proceed when there is no approved vehicle', async () => {
  const w = wizard({ approvedVehicles: [], selectedVehicle: undefined });
  const screen = await render(<VehicleStepFooter wizard={w} />);
  await fireEvent.press(screen.getByText('Tiếp tục: Chọn lộ trình'));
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
