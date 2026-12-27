import { act, renderHook } from '@testing-library/react-native';
import { CombinedGraphQLErrors } from '@apollo/client/errors';
import { AuthProvider, useAuth } from '@/context/auth.context';
import { InMemoryCache, gql } from '@apollo/client';
import { reportAccountLocked } from '@/lib/account-lock';

const TOKEN = 'routeshare_jwt_token';
const PROFILE = 'routeshare_user_profile';
const cachedUser = { id: 'cached', fullName: 'Khách' };
const mockStorage = new Map<string, string>();
const mockFetchMe = jest.fn();
const mockMutate = jest.fn();
const mockClearCodes = jest.fn(async () => {});
const mockCache = new InMemoryCache();
const ACCOUNT_QUERY = gql`
  query MyAccountTrips {
    myPublishedTrips {
      id
    }
  }
`;
const mockClearStore = jest.fn(async () => {
  mockCache.restore({});
});
const mockClient = { clearStore: mockClearStore };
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
  useApolloClient: () => mockClient,
  useMutation: () => [mockMutate],
  useLazyQuery: () => [mockFetchMe],
}));
beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  mockStorage.clear();
  mockCache.restore({});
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

it.each([{ code: 'UNAUTHENTICATED' }, { code: 'BAD_REQUEST', status: 401 }])(
  'removes the session when authentication is rejected with %j',
  async (extensions) => {
    mockFetchMe.mockRejectedValue(
      new CombinedGraphQLErrors({
        errors: [{ message: 'Phiên đã hết hạn', extensions }],
      }),
    );
    const hook = await renderHook(() => useAuth(), { wrapper: AuthProvider });
    expect(hook.result.current.token).toBeNull();
    expect(mockStorage.has(TOKEN)).toBe(false);
    expect(mockStorage.has(PROFILE)).toBe(false);
  },
);

it('refreshes a successfully verified profile', async () => {
  mockFetchMe.mockResolvedValue({ data: { me: { ...cachedUser, fullName: 'Đã cập nhật' } } });
  const hook = await renderHook(() => useAuth(), { wrapper: AuthProvider });
  expect(hook.result.current.user?.fullName).toBe('Đã cập nhật');
  expect(JSON.parse(mockStorage.get(PROFILE)!).fullName).toBe('Đã cập nhật');
});

it('does not restore a signed-out session from a delayed bootstrap response', async () => {
  const resolve = pendingVerification();
  const hook = await renderHook(() => useAuth(), { wrapper: AuthProvider });
  mockCache.writeQuery({
    query: ACCOUNT_QUERY,
    data: { myPublishedTrips: [{ id: 'old-account-trip' }] },
  });
  await act(async () => {
    await hook.result.current.signOut();
  });
  await act(async () => {
    resolve({ data: { me: cachedUser } });
  });
  expect(hook.result.current.user).toBeNull();
  expect(mockStorage.has(PROFILE)).toBe(false);
  expect(mockCache.readQuery({ query: ACCOUNT_QUERY })).toBeNull();
  expect(mockClearStore).toHaveBeenCalledTimes(1);
});

it('does not overwrite a new account with an earlier bootstrap response', async () => {
  const resolve = pendingVerification();
  mockMutate.mockResolvedValue({
    data: { signIn: { accessToken: 'new-token', user: { id: 'new' } } },
  });
  const hook = await renderHook(() => useAuth(), { wrapper: AuthProvider });
  mockCache.writeQuery({
    query: ACCOUNT_QUERY,
    data: { myPublishedTrips: [{ id: 'old-account-trip' }] },
  });
  await act(async () => {
    await hook.result.current.signIn('0900000000', 'password');
  });
  await act(async () => {
    resolve({ data: { me: cachedUser } });
  });
  expect(hook.result.current.user?.id).toBe('new');
  expect(mockStorage.get(TOKEN)).toBe('new-token');
  expect(JSON.parse(mockStorage.get(PROFILE)!).id).toBe('new');
  expect(mockCache.readQuery({ query: ACCOUNT_QUERY })).toBeNull();
  expect(mockClearStore).toHaveBeenCalledTimes(1);
});

it('persists credentials before exposing the new account', async () => {
  mockFetchMe.mockResolvedValue({ data: { me: cachedUser } });
  mockMutate.mockResolvedValue({
    data: { signIn: { accessToken: 'new-token', user: { id: 'new' } } },
  });
  const hook = await renderHook(() => useAuth(), { wrapper: AuthProvider });
  let release!: () => void;
  const persisted = new Promise<void>((resolve) => {
    release = resolve;
  });
  mockSetItem.mockImplementationOnce(async (key, value) => {
    await persisted;
    mockStorage.set(key, value);
  });
  let signingIn!: Promise<unknown>;
  await act(async () => {
    signingIn = hook.result.current.signIn('user', 'password');
  });
  expect(hook.result.current.user).toBeNull();
  expect(hook.result.current.isLoading).toBe(true);
  expect(mockStorage.get(TOKEN)).toBe('cached-token');
  await act(async () => {
    release();
    await signingIn;
  });
  expect(hook.result.current.user?.id).toBe('new');
  expect(mockStorage.get(TOKEN)).toBe('new-token');
});

it('rejects a late authentication response after logout', async () => {
  mockFetchMe.mockResolvedValue({ data: { me: cachedUser } });
  let resolve!: (value: unknown) => void;
  mockMutate.mockReturnValue(
    new Promise((done) => {
      resolve = done;
    }),
  );
  const hook = await renderHook(() => useAuth(), { wrapper: AuthProvider });
  await act(async () => {
    const failure = hook.result.current.signIn('user', 'password').catch((cause: unknown) => cause);
    await hook.result.current.signOut();
    resolve({ data: { signIn: { accessToken: 'late', user: { id: 'late' } } } });
    expect(await failure).toBeInstanceOf(Error);
  });
  expect(hook.result.current.user).toBeNull();
  expect(mockStorage.has(TOKEN)).toBe(false);
  expect(mockClearStore).toHaveBeenCalledTimes(1);
});

it('removes a partially persisted credential when installing the new session fails', async () => {
  mockFetchMe.mockResolvedValue({ data: { me: cachedUser } });
  mockMutate.mockResolvedValue({
    data: { signIn: { accessToken: 'new-token', user: { id: 'new' } } },
  });
  const hook = await renderHook(() => useAuth(), { wrapper: AuthProvider });
  mockSetItem
    .mockImplementationOnce(async (key, value) => {
      mockStorage.set(key, value);
    })
    .mockRejectedValueOnce(new Error('secure store unavailable'));
  await act(async () => {
    await expect(hook.result.current.signIn('user', 'password')).rejects.toThrow(
      'secure store unavailable',
    );
  });
  expect(hook.result.current.user).toBeNull();
  expect(mockStorage.has(TOKEN)).toBe(false);
  expect(mockStorage.has(PROFILE)).toBe(false);
  await act(async () => {
    await hook.result.current.signIn('user', 'password');
  });
  expect(hook.result.current.user?.id).toBe('new');
});

it('marks the session as locked when the server refuses a locked account', async () => {
  mockFetchMe.mockResolvedValue({ data: { me: { id: 'cached', status: 'ACTIVE' } } });
  const hook = await renderHook(() => useAuth(), { wrapper: AuthProvider });
  expect(hook.result.current.user?.status).toBe('ACTIVE');
  await act(async () => reportAccountLocked());
  expect(hook.result.current.user?.status).toBe('SUSPENDED');
  expect(hook.result.current.token).toBe('cached-token');
});
