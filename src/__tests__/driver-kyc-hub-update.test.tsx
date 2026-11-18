import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { DriverKycHub } from '@/components/driver-kyc/driver-kyc-hub';
import { getDriverKycSummary } from '@/lib/driver-kyc';
import type { DriverProfileData, DriverVerificationItem } from '@/graphql/queries/driver.queries';

jest.mock('@apollo/client/react', () => ({ useMutation: () => [jest.fn()] }));
jest.mock('@/components/ui/uber-tile-icon', () => ({ UberTileIcon: () => null }));
jest.mock('@/context/auth.context', () => ({ useAuth: () => ({ user: null }) }));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

function doc(
  type: DriverVerificationItem['type'],
  status: DriverVerificationItem['status'],
  extra: Partial<DriverVerificationItem> = {},
): DriverVerificationItem {
  return {
    id: `${type}-1`,
    type,
    documentNumber: '001234567890',
    licenseClass: type === 'DRIVER_LICENSE' ? 'B2' : null,
    frontPhotoUrl: 'https://example.com/front.jpg',
    status,
    createdAt: '2026-10-01T00:00:00Z',
    ...extra,
  };
}

async function renderHub(verifications: DriverVerificationItem[], profileStatus = 'APPROVED') {
  const profile: DriverProfileData = {
    id: 'p1',
    experienceYears: 3,
    bio: 'Đi làm mỗi ngày',
    verificationStatus: profileStatus as DriverProfileData['verificationStatus'],
    verifications,
  };
  const onOpenStep = jest.fn();
  const onOpenDocument = jest.fn();
  const view = await render(
    <DriverKycHub
      profile={profile}
      summary={getDriverKycSummary(profile, [])}
      refreshing={false}
      onRefresh={jest.fn()}
      onOpenStep={onOpenStep}
      onOpenDocument={onOpenDocument}
    />,
  );
  return { view, onOpenStep, onOpenDocument };
}

it('shows the active-driver banner', async () => {
  const { view } = await renderHub([doc('IDENTITY_CARD', 'APPROVED')]);
  expect(view.getByText('Tài khoản tài xế đang hoạt động')).toBeTruthy();
});

it('puts experience in its own "Thông tin tài xế" group and opens the profile step', async () => {
  const { view, onOpenStep } = await renderHub([]);
  expect(view.getByText('Thông tin tài xế')).toBeTruthy();
  expect(view.getByText('Kinh nghiệm 3 năm')).toBeTruthy();
  await fireEvent.press(view.getByLabelText('Thông tin tài xế, xem hoặc chỉnh sửa'));
  expect(onOpenStep).toHaveBeenCalledWith('profile');
});

it('shows the masked number and expiry, no badge when approved, and opens the detail page', async () => {
  const identity = doc('IDENTITY_CARD', 'APPROVED');
  const license = doc('DRIVER_LICENSE', 'APPROVED', { expiresAt: '2030-12-15T00:00:00Z' });
  const { view, onOpenDocument } = await renderHub([identity, license]);

  expect(view.getAllByText('•••• 7890')).toHaveLength(2);
  expect(view.getByText('Hạn sử dụng: 12/2030')).toBeTruthy();
  // Approved is the normal state: no badge, but screen readers still hear it.
  expect(view.queryByText('Đã duyệt')).toBeNull();
  expect(view.queryByText('Sửa')).toBeNull();
  expect(view.queryByText('Cập nhật')).toBeNull();

  await fireEvent.press(view.getByLabelText('Căn cước công dân, Đã duyệt'));
  await fireEvent.press(view.getByLabelText('Giấy phép lái xe · B2, Đã duyệt'));
  expect(onOpenDocument.mock.calls).toEqual([[identity], [license]]);
});

it('shows "Chờ duyệt" and "Bị từ chối" badges for documents under review or rejected', async () => {
  const { view } = await renderHub([
    doc('IDENTITY_CARD', 'PENDING'),
    doc('DRIVER_LICENSE', 'REJECTED'),
  ]);
  expect(view.getByText('Chờ duyệt')).toBeTruthy();
  expect(view.getByText('Bị từ chối')).toBeTruthy();
});

it('opens the submit step directly for a document not yet submitted', async () => {
  const { view, onOpenStep, onOpenDocument } = await renderHub([], 'NOT_SUBMITTED');
  await fireEvent.press(view.getByLabelText('Căn cước công dân, Chưa nộp'));
  await fireEvent.press(view.getByLabelText('Giấy phép lái xe, Chưa nộp'));
  expect(onOpenStep.mock.calls).toEqual([['identity'], ['license']]);
  expect(onOpenDocument).not.toHaveBeenCalled();
});
