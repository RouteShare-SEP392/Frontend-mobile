import { act, renderHook } from '@testing-library/react-native';
import { CombinedGraphQLErrors } from '@apollo/client/errors';
import { AuthProvider, useAuth } from '@/context/auth.context';

const TOKEN = 'routeshare_jwt_token';
const PROFILE = 'routeshare_user_profile';
const cachedUser = { id: 'cached', fullName: 'Khách' };
const mockStorage = new Map<string, string>();
const mockFetchMe = jest.fn();
const mockMutate = jest.fn();
const mockClearCodes = jest.fn(async () => {});
const mockSetItem = jest.fn(async (key: string, value: string) => {
  mockStorage.set(key, value);
});
jest.mock('@/lib/storage', () => ({
  authStorage: {
    getItem: async (key: string) => mockStorage.get(key) ?? null,
    setItem: (key: string, value: string) => mockSetItem(key, value),
    deleteItem: async (key: string) => {
      mockStorage.delete(key);
    },
  },
}));
jest.mock('@/lib/boarding-code-cache', () => ({
  clearBoardingCodes: () => mockClearCodes(),
}));
jest.mock('@apollo/client/react', () => ({
  useMutation: () => [mockMutate],
  useLazyQuery: () => [mockFetchMe],
}));
beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  mockStorage.clear();
  mockStorage.set(TOKEN, 'cached-token');
  mockStorage.set(PROFILE, JSON.stringify(cachedUser));
});
afterEach(() => jest.useRealTimers());

function pendingVerification() {
  let resolve!: (value: unknown) => void;
  const promise = new Promise((done) => {
    resolve = done;
  });
  mockFetchMe.mockReturnValue(promise);
  return resolve;
}

it('stops waiting after 12 seconds without deleting a session on timeout', async () => {
  const resolve = pendingVerification();
  const hook = await renderHook(() => useAuth(), { wrapper: AuthProvider });
  await act(async () => {
    jest.advanceTimersByTime(12001);
  });
  expect(hook.result.current.isLoading).toBe(false);
  expect(hook.result.current.token).toBe('cached-token');
  expect(mockStorage.get(TOKEN)).toBe('cached-token');
  await act(async () => {
    resolve({ data: { me: { id: 'late' } } });
  });
  expect(hook.result.current.user?.id).toBe('cached');
});

it('keeps the cached session on a transient verification error', async () => {
  mockFetchMe.mockRejectedValue(new Error('network unavailable'));
  const hook = await renderHook(() => useAuth(), { wrapper: AuthProvider });
  expect(hook.result.current.isLoading).toBe(false);
  expect(hook.result.current.token).toBe('cached-token');
  expect(mockStorage.get(PROFILE)).toBe(JSON.stringify(cachedUser));
});

it('removes the session when the server explicitly rejects authentication', async () => {
  mockFetchMe.mockRejectedValue(
    new CombinedGraphQLErrors({
      errors: [{ message: 'Phiên đã hết hạn', extensions: { code: 'UNAUTHENTICATED' } }],
    }),
  );
  const hook = await renderHook(() => useAuth(), { wrapper: AuthProvider });
  expect(hook.result.current.token).toBeNull();
  expect(mockStorage.has(TOKEN)).toBe(false);
  expect(mockStorage.has(PROFILE)).toBe(false);
});

it('refreshes a successfully verified profile', async () => {
  mockFetchMe.mockResolvedValue({ data: { me: { ...cachedUser, fullName: 'Đã cập nhật' } } });
  const hook = await renderHook(() => useAuth(), { wrapper: AuthProvider });
  expect(hook.result.current.user?.fullName).toBe('Đã cập nhật');
  expect(JSON.parse(mockStorage.get(PROFILE)!).fullName).toBe('Đã cập nhật');
});

it('does not restore a signed-out session from a delayed bootstrap response', async () => {
  const resolve = pendingVerification();
  const hook = await renderHook(() => useAuth(), { wrapper: AuthProvider });
  await act(async () => {
    await hook.result.current.signOut();
  });
  await act(async () => {
    resolve({ data: { me: cachedUser } });
  });
  expect(hook.result.current.user).toBeNull();
  expect(mockStorage.has(PROFILE)).toBe(false);
});

it('does not overwrite a new account with an earlier bootstrap response', async () => {
  const resolve = pendingVerification();
  mockMutate.mockResolvedValue({
    data: { signIn: { accessToken: 'new-token', user: { id: 'new' } } },
  });
  const hook = await renderHook(() => useAuth(), { wrapper: AuthProvider });
  await act(async () => {
    await hook.result.current.signIn('0900000000', 'password');
  });
  await act(async () => {
    resolve({ data: { me: cachedUser } });
  });
  expect(hook.result.current.user?.id).toBe('new');
  expect(mockStorage.get(TOKEN)).toBe('new-token');
  expect(JSON.parse(mockStorage.get(PROFILE)!).id).toBe('new');
});
