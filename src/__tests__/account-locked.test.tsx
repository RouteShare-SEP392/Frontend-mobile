import { CombinedGraphQLErrors } from '@apollo/client/errors';
import { useQuery } from '@apollo/client/react';
import { fireEvent, render } from '@testing-library/react-native';
import AccountLockedScreen from '../../app/account-locked';
import {
  canOpenWhileLocked,
  isAccountLockedError,
  reportAccountLocked,
  subscribeAccountLocked,
} from '@/lib/account-lock';

const mockPush = jest.fn();
const mockUpdateUserData = jest.fn();
const mockSignOut = jest.fn(async () => {});
const mockAuth = {
  user: { id: 'u1', status: 'SUSPENDED' },
  updateUserData: mockUpdateUserData,
  signOut: mockSignOut,
};
jest.mock('expo-router', () => ({
  useFocusEffect: jest.fn(),
  useRouter: () => ({ push: mockPush }),
}));
jest.mock('@/context/auth.context', () => ({ useAuth: () => mockAuth }));
jest.mock('@apollo/client/react', () => ({ useQuery: jest.fn() }));

const refetch = jest.fn(async () => ({}));
function answer(value: object) {
  jest
    .mocked(useQuery)
    .mockReturnValue({ loading: false, refetch, ...value } as unknown as ReturnType<
      typeof useQuery
    >);
}
const lockedData = {
  me: { id: 'u1', status: 'SUSPENDED' },
  myAccountLock: { id: 'l1', reason: 'Vi phạm nhiều lần.', lockedAt: '2026-12-27T07:00:00Z' },
  myDriverWallet: { availableVnd: '50000' },
};

beforeEach(() => jest.clearAllMocks());

it('shows the reason and balance and opens the wallet and support', async () => {
  answer({ data: lockedData });
  const ui = await render(<AccountLockedScreen />);
  expect(ui.getByText('Vi phạm nhiều lần.')).toBeTruthy();
  expect(ui.getByText('50.000 đ')).toBeTruthy();
  await fireEvent.press(ui.getByText('Mở ví để rút tiền'));
  expect(mockPush).toHaveBeenLastCalledWith('/wallet-detail');
  await fireEvent.press(ui.getByText('Liên hệ hỗ trợ'));
  expect(mockPush).toHaveBeenLastCalledWith('/support-cases');
  expect(mockUpdateUserData).not.toHaveBeenCalled();
});

it('leaves the locked state once the server says the account is active', async () => {
  answer({ data: { ...lockedData, me: { id: 'u1', status: 'ACTIVE' }, myAccountLock: null } });
  await render(<AccountLockedScreen />);
  expect(mockUpdateUserData).toHaveBeenCalledWith({ status: 'ACTIVE' });
});

it('ignores an answer that belongs to another account', async () => {
  answer({ data: { ...lockedData, me: { id: 'other', status: 'ACTIVE' } } });
  await render(<AccountLockedScreen />);
  expect(mockUpdateUserData).not.toHaveBeenCalled();
});

it('offers a retry and sign-out when the lock cannot be loaded', async () => {
  answer({ data: undefined, error: new Error('offline') });
  const ui = await render(<AccountLockedScreen />);
  await fireEvent.press(ui.getByText('Thử lại'));
  expect(refetch).toHaveBeenCalled();
  await fireEvent.press(ui.getByText('Đăng xuất'));
  expect(mockSignOut).toHaveBeenCalled();
});

it('recognises only the lock error and notifies subscribers', () => {
  const error = (code: string) =>
    new CombinedGraphQLErrors({ errors: [{ message: 'x', extensions: { code } }] });
  expect(isAccountLockedError(error('ACCOUNT_LOCKED'))).toBe(true);
  expect(isAccountLockedError(error('ACCOUNT_LOCK_REQUESTED'))).toBe(false);
  expect(isAccountLockedError(new Error('ACCOUNT_LOCKED'))).toBe(false);
  const listener = jest.fn();
  const stop = subscribeAccountLocked(listener);
  reportAccountLocked();
  stop();
  reportAccountLocked();
  expect(listener).toHaveBeenCalledTimes(1);
});

it('limits navigation to the screens a locked account may use', () => {
  expect(
    ['account-locked', 'wallet-detail', 'support-cases', 'notifications'].every(canOpenWhileLocked),
  ).toBe(true);
  expect(['(tabs)', 'publish', 'booking', undefined].some(canOpenWhileLocked)).toBe(false);
});
