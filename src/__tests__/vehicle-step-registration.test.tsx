import React from 'react';
import { render } from '@testing-library/react-native';
import { VehicleStep } from '@/components/driver-kyc/vehicle-step';
import type {
  DriverVerificationItem,
  VehicleItem,
  VehicleVerificationItem,
} from '@/graphql/queries/driver.queries';

jest.mock('@apollo/client/react', () => ({ useMutation: () => [jest.fn(), { loading: false }] }));
jest.mock('@/hooks/use-azure-upload', () => ({
  useAzureUpload: () => ({ isUploading: false, uploadProgress: null, selectAndUpload: jest.fn() }),
}));
jest.mock('@/components/ui/uber-tile-icon', () => ({ UberTileIcon: () => null }));

const paper = (
  status: VehicleVerificationItem['status'],
  createdAt: string,
  number: string,
): VehicleVerificationItem => ({
  id: `${status}-${createdAt}`,
  documentType: 'VEHICLE_REGISTRATION',
  documentNumber: number,
  frontPhotoUrl: `https://example.com/${number}-front.jpg`,
  backPhotoUrl: `https://example.com/${number}-back.jpg`,
  status,
  createdAt,
});

const vehicle = (
  verifications: VehicleVerificationItem[],
  status: VehicleItem['verificationStatus'],
) =>
  ({
    id: 'v1',
    make: 'Honda',
    model: 'Air Blade',
    color: 'Đen',
    plateNumber: '59X3-67890',
    vehicleType: 'MOTORBIKE',
    seatCapacity: 2,
    verificationStatus: status,
    isActive: true,
    verifications,
  }) as VehicleItem;

it('pre-fills the latest submitted cà-vẹt (number and photos) and blocks an unchanged resend', async () => {
  const screen = await render(
    <VehicleStep
      existingVehicle={vehicle(
        [paper('REJECTED', '2026-10-01', 'OLD1'), paper('APPROVED', '2026-11-01', 'NEW2')],
        'APPROVED',
      )}
      onDone={jest.fn()}
    />,
  );
  expect(screen.getByDisplayValue('NEW2')).toBeTruthy();
  // A filled photo slot offers "Đổi …"; an empty one offers "Tải …".
  expect(screen.getByLabelText('Đổi cà-vẹt mặt trước *')).toBeTruthy();
  expect(screen.getByLabelText('Đổi cà-vẹt mặt sau')).toBeTruthy();
  expect(
    screen.getByText('Đây là cà-vẹt bạn đã nộp. Sửa số hoặc chụp lại ảnh để gửi bản cập nhật.'),
  ).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Nộp cà-vẹt' }).props.accessibilityState).toMatchObject(
    { disabled: true },
  );
});

it('keeps the number but asks for new photos after a rejection', async () => {
  const screen = await render(
    <VehicleStep
      existingVehicle={vehicle([paper('REJECTED', '2026-11-01', 'REJ9')], 'REJECTED')}
      onDone={jest.fn()}
    />,
  );
  expect(screen.getByDisplayValue('REJ9')).toBeTruthy();
  expect(screen.getByLabelText('Tải cà-vẹt mặt trước *')).toBeTruthy();
  expect(screen.getByLabelText('Tải cà-vẹt mặt sau')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Nộp cà-vẹt' }).props.accessibilityState).toMatchObject(
    { disabled: false },
  );
});

it('blocks new registration until approval, then offers only the licensed vehicle type', async () => {
  const license: DriverVerificationItem = {
    id: 'license-1',
    type: 'DRIVER_LICENSE',
    licenseClass: 'A1',
    status: 'PENDING',
    documentNumber: 'test-license',
    frontPhotoUrl: 'https://example.com/front.jpg',
  };
  const onDone = jest.fn();
  const screen = await render(<VehicleStep licenses={[license]} onDone={onDone} />);
  expect(screen.queryAllByRole('radio')).toHaveLength(0);
  expect(screen.getByRole('button', { name: 'Hoàn tất' })).toBeDisabled();

  await screen.rerender(
    <VehicleStep licenses={[{ ...license, status: 'APPROVED' }]} onDone={onDone} />,
  );
  expect(screen.getAllByRole('radio')).toHaveLength(1);
  expect(screen.getByRole('radio', { name: 'Xe máy', selected: true })).toBeTruthy();
  expect(screen.getByDisplayValue('2')).toHaveProp('editable', false);
});
