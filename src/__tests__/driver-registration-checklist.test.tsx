import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { getDriverKycSummary, registrationChecklist } from '@/lib/driver-kyc';
import { RegistrationChecklist } from '@/components/driver-kyc/registration-checklist';
import { RequirementsCheck } from '@/components/driver-kyc/requirements-check';
import type {
  DriverProfileData,
  DriverVerificationItem,
  VehicleItem,
} from '@/graphql/queries/driver.queries';

const doc = (
  type: DriverVerificationItem['type'],
  status: DriverVerificationItem['status'],
): DriverVerificationItem => ({
  id: `${type}-1`,
  type,
  documentNumber: '001234567890',
  licenseClass: type === 'DRIVER_LICENSE' ? 'B2' : null,
  frontPhotoUrl: 'https://example.com/f.jpg',
  status,
  createdAt: '2026-11-01T00:00:00Z',
});
const vehicle = (status: VehicleItem['verificationStatus']) =>
  ({ id: 'v1', verificationStatus: status, isActive: true }) as VehicleItem;
const profile = (verifications: DriverVerificationItem[]): DriverProfileData => ({
  id: 'p1',
  experienceYears: 3,
  verificationStatus: 'PENDING',
  verifications,
});

describe('registrationChecklist', () => {
  it('counts submitted parts and points at the first one still to do', () => {
    const list = registrationChecklist(
      getDriverKycSummary(profile([doc('IDENTITY_CARD', 'PENDING')]), []),
    );
    expect(list.items.map((i) => i.status)).toEqual([
      'DONE',
      'PENDING',
      'NOT_SUBMITTED',
      'NOT_SUBMITTED',
    ]);
    expect(list.submitted).toBe(2);
    expect(list.next?.key).toBe('license');
    expect(list.underReview).toBe(false);
  });

  it('sends a rejected part back to the top of the to-do list', () => {
    const list = registrationChecklist(
      getDriverKycSummary(
        profile([doc('IDENTITY_CARD', 'REJECTED'), doc('DRIVER_LICENSE', 'PENDING')]),
        [vehicle('PENDING')],
      ),
    );
    expect(list.next).toMatchObject({ key: 'identity', status: 'REJECTED' });
  });

  it('is under review once every part is in and something is pending', () => {
    const list = registrationChecklist(
      getDriverKycSummary(
        profile([doc('IDENTITY_CARD', 'PENDING'), doc('DRIVER_LICENSE', 'APPROVED')]),
        [vehicle('PENDING')],
      ),
    );
    expect(list.next).toBeNull();
    expect(list.submitted).toBe(4);
    expect(list.underReview).toBe(true);
  });
});

describe('RegistrationChecklist', () => {
  it('shows progress and a continue button that opens the next part', async () => {
    const onOpen = jest.fn();
    const view = await render(
      <RegistrationChecklist
        summary={getDriverKycSummary(profile([doc('IDENTITY_CARD', 'PENDING')]), [])}
        refreshing={false}
        onRefresh={jest.fn()}
        onOpen={onOpen}
      />,
    );
    expect(view.getByText('Hoàn thành 2/4')).toBeTruthy();
    expect(view.getByText('Chờ duyệt')).toBeTruthy();
    await fireEvent.press(view.getByText('Tiếp tục: Giấy phép lái xe'));
    await fireEvent.press(view.getByLabelText('Căn cước công dân, Chờ duyệt'));
    expect(onOpen.mock.calls).toEqual([['license'], ['identity']]);
  });

  it('says "Nộp lại" for a rejected part', async () => {
    const view = await render(
      <RegistrationChecklist
        summary={getDriverKycSummary(profile([doc('IDENTITY_CARD', 'REJECTED')]), [])}
        refreshing={false}
        onRefresh={jest.fn()}
        onOpen={jest.fn()}
      />,
    );
    expect(view.getByText('Nộp lại: Căn cước công dân')).toBeTruthy();
  });

  it('shows the review timeline and no continue button once everything is submitted', async () => {
    const view = await render(
      <RegistrationChecklist
        summary={getDriverKycSummary(
          profile([doc('IDENTITY_CARD', 'PENDING'), doc('DRIVER_LICENSE', 'PENDING')]),
          [vehicle('PENDING')],
        )}
        refreshing={false}
        onRefresh={jest.fn()}
        onOpen={jest.fn()}
      />,
    );
    expect(view.getByText('Hồ sơ đang được duyệt')).toBeTruthy();
    expect(view.getByText('Đang duyệt giấy tờ')).toBeTruthy();
    expect(view.queryByText(/^Tiếp tục:/)).toBeNull();
  });
});

it('asks what the driver needs before starting, with ready / not-ready choices', async () => {
  const onReady = jest.fn();
  const onNotReady = jest.fn();
  const view = await render(<RequirementsCheck onReady={onReady} onNotReady={onNotReady} />);
  expect(view.getByText('Bạn đã có đủ những thứ sau?')).toBeTruthy();
  expect(view.getByText('Căn cước công dân gắn chip')).toBeTruthy();
  await fireEvent.press(view.getByText('Tôi đã sẵn sàng'));
  await fireEvent.press(view.getByText('Chưa đủ'));
  expect(onReady).toHaveBeenCalledTimes(1);
  expect(onNotReady).toHaveBeenCalledTimes(1);
});
