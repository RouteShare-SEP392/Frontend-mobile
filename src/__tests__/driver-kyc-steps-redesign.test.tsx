import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { VehicleStep } from '@/components/driver-kyc/vehicle-step';
import { DocumentStep } from '@/components/driver-kyc/document-step';

const mockMutate = jest.fn();
jest.mock('@apollo/client/react', () => ({
  useMutation: () => [mockMutate, { loading: false }],
}));
jest.mock('@/hooks/use-azure-upload', () => ({
  useAzureUpload: () => ({ isUploading: false, uploadProgress: '', selectAndUpload: jest.fn() }),
}));
jest.mock('@/components/ui/uber-tile-icon', () => ({ UberTileIcon: () => null }));

/** Text of every node in render order. */
const texts = (view: Awaited<ReturnType<typeof render>>) =>
  view.getAllByText(/./).map((n) => String(n.props.children));

it('keeps "Gửi hồ sơ" disabled until the driver ticks the accuracy pledge', async () => {
  const view = await render(
    <VehicleStep licenseClasses={['B2']} requireConsent onDone={jest.fn()} />,
  );
  const send = view.getByRole('button', { name: 'Gửi hồ sơ' });
  expect(send.props.accessibilityState).toMatchObject({ disabled: true });

  await fireEvent.press(view.getByRole('checkbox'));
  expect(view.getByRole('button', { name: 'Gửi hồ sơ' }).props.accessibilityState).toMatchObject({
    disabled: false,
  });
});

it('groups the vehicle step into vehicle info and the cà-vẹt with capture tips', async () => {
  const view = await render(<VehicleStep licenseClasses={['B2']} onDone={jest.fn()} />);
  expect(view.getByText('Thông tin xe')).toBeTruthy();
  expect(view.getByText('Cà-vẹt (giấy đăng ký xe)')).toBeTruthy();
  expect(view.getByText('Mẹo chụp để duyệt nhanh')).toBeTruthy();
  expect(view.queryByRole('checkbox')).toBeNull();
});

it('asks for the photos first, then the details printed on the card', async () => {
  const view = await render(
    <DocumentStep type="IDENTITY_CARD" previous={null} onDone={jest.fn()} />,
  );
  expect(view.getByText('Chụp căn cước công dân')).toBeTruthy();
  expect(view.getByLabelText('Chụp hoặc chọn ảnh: Mặt trước CCCD')).toBeTruthy();
  const order = texts(view);
  expect(order.indexOf('Mẹo chụp để duyệt nhanh')).toBeLessThan(
    order.indexOf('Thông tin trên thẻ'),
  );
  expect(view.getByRole('button', { name: 'Gửi duyệt' })).toBeTruthy();
});

it('offers "Quay lại" on every registration step', async () => {
  const onBack = jest.fn();
  const doc = await render(
    <DocumentStep type="DRIVER_LICENSE" previous={null} onDone={jest.fn()} onBack={onBack} />,
  );
  await fireEvent.press(doc.getByRole('button', { name: 'Quay lại' }));
  await doc.unmount();

  const vehicle = await render(
    <VehicleStep licenseClasses={['B2']} onDone={jest.fn()} onBack={onBack} />,
  );
  expect(vehicle.queryByText('Để sau')).toBeNull();
  await fireEvent.press(vehicle.getByRole('button', { name: 'Quay lại' }));
  expect(onBack).toHaveBeenCalledTimes(2);
});
