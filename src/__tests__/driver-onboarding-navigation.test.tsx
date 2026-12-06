import React from 'react';
import { BackHandler } from 'react-native';
import { act, fireEvent, render } from '@testing-library/react-native';
import DriverOnboardingScreen from '../../app/driver-onboarding';
import type { DriverKycSummary } from '@/lib/driver-kyc';

const mockBack = jest.fn();
const mockDismissTo = jest.fn();
let mockSummary: DriverKycSummary;

jest.mock('expo-router', () => ({
  useRouter: () => ({
    back: mockBack,
    canGoBack: () => true,
    dismissTo: mockDismissTo,
    replace: jest.fn(),
    push: jest.fn(),
  }),
  useLocalSearchParams: () => ({}),
}));
jest.mock('@/context/auth.context', () => ({
  useAuth: () => ({ user: { isPhoneVerified: true } }),
}));
jest.mock('@/hooks/use-driver-kyc', () => ({
  useDriverKyc: () => ({
    profile: { experienceYears: 3 },
    summary: mockSummary,
    initialLoading: false,
    refreshing: false,
    refetch: jest.fn(),
  }),
}));
jest.mock('react-native-safe-area-context', () => {
  const { View } = jest.requireActual('react-native');
  return {
    SafeAreaView: View,
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  };
});
// Steps are stubbed: this test covers wizard navigation, not the forms.
function mockStep(label: string, onPress?: () => void) {
  const { Pressable, Text } = jest.requireActual('react-native');
  return (
    <Pressable onPress={onPress}>
      <Text>{label}</Text>
    </Pressable>
  );
}
jest.mock('@/components/driver-kyc/profile-step', () => ({
  ProfileStep: ({ onDone }: { onDone: () => void }) => mockStep('step:profile', onDone),
}));
jest.mock('@/components/driver-kyc/document-step', () => ({
  DocumentStep: ({ type, onDone }: { type: string; onDone: () => void }) =>
    mockStep(`step:${type}`, onDone),
}));
jest.mock('@/components/driver-kyc/vehicle-step', () => ({
  VehicleStep: () => mockStep('step:vehicle'),
}));

const pending = { status: 'PENDING' } as DriverKycSummary['identity'];

beforeEach(() => {
  mockBack.mockClear();
  mockDismissTo.mockClear();
  // Profile + CCCD submitted: the wizard resumes at GPLX.
  mockSummary = {
    hasProfile: true,
    isDriverApproved: false,
    profileStatus: 'PENDING',
    identity: pending,
    licenses: [],
    license: null,
    identityStatus: 'PENDING',
    licenseStatus: 'NOT_SUBMITTED',
    vehicles: [],
    hasApprovedVehicle: false,
    nextStep: 'license',
  };
});

it('provides a direct Home exit from the license step without walking back through the wizard', async () => {
  const screen = await render(<DriverOnboardingScreen />);
  expect(screen.getByText('step:DRIVER_LICENSE')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Trang chủ' }));
  expect(mockDismissTo).toHaveBeenCalledWith('/(tabs)');
  expect(mockBack).not.toHaveBeenCalled();
});

it('walks back one step at a time with the header arrow, then leaves', async () => {
  const screen = await render(<DriverOnboardingScreen />);
  expect(screen.getByText('step:DRIVER_LICENSE')).toBeTruthy();

  await fireEvent.press(screen.getByLabelText('Quay lại'));
  expect(screen.getByText('step:IDENTITY_CARD')).toBeTruthy();

  await fireEvent.press(screen.getByLabelText('Quay lại'));
  expect(screen.getByText('step:profile')).toBeTruthy();
  expect(mockBack).not.toHaveBeenCalled();

  await fireEvent.press(screen.getByLabelText('Quay lại'));
  expect(mockBack).toHaveBeenCalledTimes(1);
});

it('continues forward through revisited steps instead of skipping them', async () => {
  const screen = await render(<DriverOnboardingScreen />);
  await fireEvent.press(screen.getByLabelText('Quay lại'));
  await fireEvent.press(screen.getByLabelText('Quay lại'));
  await fireEvent.press(screen.getByText('step:profile'));
  expect(screen.getByText('step:IDENTITY_CARD')).toBeTruthy();
  await fireEvent.press(screen.getByText('step:IDENTITY_CARD'));
  expect(screen.getByText('step:DRIVER_LICENSE')).toBeTruthy();
});

it('handles the Android back button as a step back', async () => {
  const listeners: (() => boolean)[] = [];
  const spy = jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_, cb) => {
    listeners.push(cb as () => boolean);
    return { remove: () => listeners.splice(listeners.indexOf(cb as () => boolean), 1) };
  });
  const screen = await render(<DriverOnboardingScreen />);
  let handled = false;
  await act(async () => {
    handled = listeners[listeners.length - 1]();
  });
  expect(handled).toBe(true);
  expect(screen.getByText('step:IDENTITY_CARD')).toBeTruthy();
  spy.mockRestore();
});
