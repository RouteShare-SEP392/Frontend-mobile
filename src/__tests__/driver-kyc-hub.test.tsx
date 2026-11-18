import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { DriverKycHub } from '@/components/driver-kyc/driver-kyc-hub';
import type {
  DriverProfileData,
  DriverVerificationItem,
  VehicleItem,
} from '@/graphql/queries/driver.queries';
import type { DriverKycSummary } from '@/lib/driver-kyc';

const mockToggle = jest.fn();
const mockNotify = jest.fn();

jest.mock('@apollo/client/react', () => ({
  useMutation: () => [mockToggle],
}));
jest.mock('@/lib/dialog', () => ({
  notifyDialog: (...args: unknown[]) => mockNotify(...args),
}));
jest.mock('@/context/auth.context', () => ({
  useAuth: () => ({ user: { ratingAsDriver: 4.8, reviewCountAsDriver: 12 } }),
}));
jest.mock('@/components/ui/uber-tile-icon', () => ({ UberTileIcon: () => null }));
jest.mock('react-native-safe-area-context', () => {
  const { View } = jest.requireActual('react-native');
  return {
    SafeAreaView: View,
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  };
});

const doc = (
  type: DriverVerificationItem['type'],
  status: DriverVerificationItem['status'],
  extra: Partial<DriverVerificationItem> = {},
): DriverVerificationItem => ({
  id: `${type}-${status}`,
  type,
  documentNumber: '079201001234',
  licenseClass: type === 'DRIVER_LICENSE' ? 'B2' : null,
  frontPhotoUrl: 'f',
  backPhotoUrl: 'b',
  status,
  ...extra,
});

const vehicle = (extra: Partial<VehicleItem> = {}): VehicleItem => ({
  id: 'v1',
  make: 'Toyota',
  model: 'Vios',
  color: 'Trắng',
  plateNumber: '51K99988',
  vehicleType: 'CAR_4_SEATS',
  seatCapacity: 5,
  verificationStatus: 'APPROVED',
  isActive: true,
  ...extra,
});

function summary(over: Partial<DriverKycSummary> = {}): DriverKycSummary {
  return {
    hasProfile: true,
    isDriverApproved: true,
    profileStatus: 'APPROVED',
    identity: doc('IDENTITY_CARD', 'APPROVED'),
    licenses: [doc('DRIVER_LICENSE', 'APPROVED')],
    license: null,
    identityStatus: 'APPROVED',
    licenseStatus: 'APPROVED',
    vehicles: [vehicle()],
    hasApprovedVehicle: true,
    nextStep: null,
    ...over,
  };
}

const profile: DriverProfileData = {
  id: 'p1',
  experienceYears: 5,
  bio: 'Lái xe cẩn thận',
  verificationStatus: 'APPROVED',
};

function renderHub(s: DriverKycSummary, p: DriverProfileData = profile) {
  return render(
    <DriverKycHub
      profile={p}
      summary={s}
      refreshing={false}
      onRefresh={jest.fn()}
      onOpenStep={jest.fn()}
      onOpenDocument={jest.fn()}
    />,
  );
}

beforeEach(() => {
  mockToggle.mockReset();
  mockNotify.mockReset();
});

it('shows the active account card with its badge, driver info and rating', async () => {
  const screen = await renderHub(summary());
  expect(screen.getByText('Tài khoản tài xế')).toBeTruthy();
  expect(
    screen.getByText('Hồ sơ đã xác minh. Bạn có thể đăng chuyến và nhận đặt chỗ.'),
  ).toBeTruthy();
  // An active account needs no progress steps.
  expect(screen.queryByText('Duyệt hồ sơ')).toBeNull();
  expect(screen.getByText('Đang hoạt động')).toBeTruthy();
  expect(screen.getByText('Kinh nghiệm 5 năm')).toBeTruthy();
  expect(screen.getByText('4.8')).toBeTruthy();
});

it.each([
  ['PENDING', 'Hồ sơ đang được duyệt', 'Đang duyệt'],
  ['REJECTED', 'Hồ sơ cần bổ sung lại', 'Bị từ chối'],
  ['NOT_SUBMITTED', 'Chưa hoàn tất hồ sơ', 'Chờ nộp giấy tờ'],
] as const)('maps %s to its own title and badge', async (status, title, badge) => {
  const screen = await renderHub(summary({ profileStatus: status }));
  expect(screen.getByText(title)).toBeTruthy();
  expect(screen.getAllByText(badge).length).toBeGreaterThan(0);
});

it('shows a suspension while suspendedUntil is in the future', async () => {
  const screen = await renderHub(summary(), {
    ...profile,
    suspendedUntil: new Date(Date.now() + 86_400_000).toISOString(),
  });
  expect(screen.getByText('Tạm ngưng đăng chuyến')).toBeTruthy();
  expect(screen.getByText('Tạm ngưng')).toBeTruthy();
});

it('masks document numbers, badges every status and shows the rejection reason', async () => {
  const screen = await renderHub(
    summary({
      identity: doc('IDENTITY_CARD', 'APPROVED'),
      licenses: [doc('DRIVER_LICENSE', 'REJECTED', { rejectReason: 'Ảnh mờ' })],
    }),
  );
  expect(screen.getAllByText('•••• 1234').length).toBe(2);
  expect(screen.queryByText('079201001234')).toBeNull();
  // Approved documents and an approved, in-use vehicle show no status label.
  expect(screen.queryByText('Đã duyệt')).toBeNull();
  expect(screen.getByText('Bị từ chối')).toBeTruthy();
  expect(screen.getByText('Ảnh mờ')).toBeTruthy();
});

it('labels only vehicles needing attention: not the normal approved + in-use state', async () => {
  const screen = await renderHub(
    summary({
      vehicles: [
        vehicle(),
        vehicle({ id: 'v2', plateNumber: '59X3', isActive: false }),
        vehicle({ id: 'v3', plateNumber: '30A', verificationStatus: 'PENDING' }),
      ],
    }),
  );
  expect(screen.queryByText('Đang sử dụng')).toBeNull();
  expect(screen.getByText('Ngừng sử dụng')).toBeTruthy();
  expect(screen.getByText('Chờ duyệt')).toBeTruthy();
  expect(screen.queryAllByRole('switch')).toHaveLength(0);
});

it('stops using a vehicle only through the sheet and reports API errors', async () => {
  mockToggle.mockRejectedValueOnce(new Error('Xe đang có chuyến đang chạy'));
  const screen = await renderHub(summary());
  await fireEvent.press(screen.getByLabelText('Toyota Vios, 51K99988. Xem chi tiết và thao tác'));
  await fireEvent.press(screen.getByText('Ngừng sử dụng xe này'));
  expect(mockToggle).toHaveBeenCalledWith({ variables: { vehicleId: 'v1' } });
  expect(mockNotify).toHaveBeenCalledWith(
    'Không đổi được trạng thái xe',
    'Xe đang có chuyến đang chạy',
  );
  // The label stays on the server state after the failure.
  expect(screen.getByText('Ngừng sử dụng xe này')).toBeTruthy();
});

it('does not offer the usage toggle for a vehicle under review', async () => {
  const screen = await renderHub(
    summary({ vehicles: [vehicle({ verificationStatus: 'PENDING' })] }),
  );
  await fireEvent.press(screen.getByLabelText('Toyota Vios, 51K99988. Xem chi tiết và thao tác'));
  expect(screen.queryByText('Ngừng sử dụng xe này')).toBeNull();
  expect(screen.getByText('Xe cần được duyệt cà-vẹt trước khi dùng để đăng chuyến.')).toBeTruthy();
});
