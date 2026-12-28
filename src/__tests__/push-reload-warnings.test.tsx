import { MY_REVIEW_INVITATIONS } from '@/graphql/queries/review.queries';
import { ApolloClient, ApolloLink, InMemoryCache, gql } from '@apollo/client';
import { act, renderHook } from '@testing-library/react-native';
import * as Notifications from 'expo-notifications';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { MY_ACTIVE_TRIPS_QUERY } from '@/graphql/queries/active-trip.queries';
import { MY_NOTIFICATIONS_QUERY } from '@/graphql/queries/notification.queries';

const mockClient = new ApolloClient({
  cache: new InMemoryCache(),
  link: ApolloLink.empty(),
  devtools: { enabled: false },
});
const mockMutation = jest.fn();
const mockRouter = { push: jest.fn() };
let mockReceived: (notification?: Notifications.Notification) => void;
jest.mock('@apollo/client/react', () => ({
  useApolloClient: () => mockClient,
  useMutation: () => [mockMutation, { loading: false }],
}));
jest.mock('expo-router', () => ({ useRouter: () => mockRouter }));
jest.mock('@/context/auth.context', () => ({
  useAuth: () => ({ user: { id: 'user' }, isAuthenticated: true }),
}));
jest.mock('expo-constants', () => ({
  __esModule: true,
  default: { executionEnvironment: 'bare' },
  ExecutionEnvironment: { StoreClient: 'store' },
}));
jest.mock('expo-device', () => ({ isDevice: true }));
jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  getPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
  setNotificationChannelAsync: jest.fn(),
  getDevicePushTokenAsync: jest.fn(async () => ({ data: null })),
  AndroidImportance: { MAX: 5 },
  addNotificationReceivedListener: jest.fn((callback) => {
    mockReceived = callback;
    return { remove: jest.fn() };
  }),
  addNotificationResponseReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
  getLastNotificationResponseAsync: jest.fn(async () => null),
}));

it('handles foreground push before the inbox has ever mounted without an unknown-query warning', async () => {
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  try {
    await renderHook(() => usePushNotifications());
    await act(async () => {
      mockReceived();
    });
    expect(warn).not.toHaveBeenCalled();
  } finally {
    warn.mockRestore();
  }
});
it('uses banner and list presentation without the deprecated alert option', async () => {
  const handler = (Notifications.setNotificationHandler as jest.Mock).mock.calls[0][0];
  const behavior = await handler.handleNotification({
    request: { content: { data: { notificationType: 'trip.started' } } },
  });
  expect(behavior.shouldShowBanner).toBe(true);
  expect(behavior.shouldShowList).toBe(true);
  expect(behavior).not.toHaveProperty('shouldShowAlert');
});

it('still refreshes an active inbox without refetching unrelated screens', async () => {
  const variables = { first: 20 };
  const inboxData = { myNotifications: { items: [], hasNextPage: false, endCursor: null } };
  const otherQuery = gql`
    query OtherScreen {
      value
    }
  `;
  mockClient.writeQuery({ query: MY_NOTIFICATIONS_QUERY, variables, data: inboxData });
  mockClient.writeQuery({ query: otherQuery, data: { value: 1 } });
  const inbox = mockClient.watchQuery({ query: MY_NOTIFICATIONS_QUERY, variables });
  const other = mockClient.watchQuery({ query: otherQuery });
  const inboxSubscription = inbox.subscribe({ next: () => {} });
  const otherSubscription = other.subscribe({ next: () => {} });
  const refreshed = Promise.resolve({ data: inboxData }) as ReturnType<typeof inbox.refetch>;
  refreshed.retain = () => refreshed;
  const refetchInbox = jest.spyOn(inbox, 'refetch').mockReturnValue(refreshed);
  const refetchOther = jest.spyOn(other, 'refetch');
  try {
    await renderHook(() => usePushNotifications());
    await act(async () => {
      mockReceived();
    });
    expect(refetchInbox).toHaveBeenCalledTimes(1);
    expect(refetchOther).not.toHaveBeenCalled();
  } finally {
    inboxSubscription.unsubscribe();
    otherSubscription.unsubscribe();
    refetchInbox.mockRestore();
    refetchOther.mockRestore();
  }
});

it('refreshes visible active-trip discovery on trip push without reviving standby queries', async () => {
  mockClient.writeQuery({ query: MY_ACTIVE_TRIPS_QUERY, data: { myActiveTrips: [] } });
  const visible = mockClient.watchQuery({
    query: MY_ACTIVE_TRIPS_QUERY,
    fetchPolicy: 'cache-first',
  });
  const hidden = mockClient.watchQuery({ query: MY_ACTIVE_TRIPS_QUERY, fetchPolicy: 'standby' });
  const visibleSub = visible.subscribe({ next: () => {} });
  const hiddenSub = hidden.subscribe({ next: () => {} });
  mockClient.writeQuery({ query: MY_REVIEW_INVITATIONS, data: { myReviewInvitations: [] } });
  const invitations = mockClient.watchQuery({
    query: MY_REVIEW_INVITATIONS,
    fetchPolicy: 'cache-first',
  });
  const invitationSub = invitations.subscribe({ next: () => {} });
  const invitationResult = Promise.resolve({ data: { myReviewInvitations: [] } }) as ReturnType<
    typeof invitations.refetch
  >;
  invitationResult.retain = () => invitationResult;
  const refreshInvitations = jest.spyOn(invitations, 'refetch').mockReturnValue(invitationResult);
  const result = Promise.resolve({ data: { myActiveTrips: [] } }) as ReturnType<
    typeof visible.refetch
  >;
  result.retain = () => result;
  const refreshVisible = jest.spyOn(visible, 'refetch').mockReturnValue(result);
  const refreshHidden = jest.spyOn(hidden, 'refetch').mockReturnValue(result);
  try {
    await renderHook(() => usePushNotifications());
    await act(async () =>
      mockReceived({
        request: { content: { data: { tripId: 't' } } },
      } as unknown as Notifications.Notification),
    );
    expect(refreshVisible).toHaveBeenCalledTimes(1);
    expect(refreshHidden).not.toHaveBeenCalled();
    expect(refreshInvitations).toHaveBeenCalledTimes(1);
    await act(async () => mockReceived());
    expect(refreshVisible).toHaveBeenCalledTimes(1);
  } finally {
    visibleSub.unsubscribe();
    hiddenSub.unsubscribe();
    invitationSub.unsubscribe();
    refreshInvitations.mockRestore();
    refreshVisible.mockRestore();
    refreshHidden.mockRestore();
  }
});

it('refreshes a visible booking amount on booking push while leaving a standby booking stopped', async () => {
  const query = gql`
    query Booking {
      receiptVersion
    }
  `;
  mockClient.writeQuery({ query, data: { receiptVersion: 1 } });
  const visible = mockClient.watchQuery({ query, fetchPolicy: 'cache-first' });
  const hidden = mockClient.watchQuery({ query, fetchPolicy: 'standby' });
  const a = visible.subscribe({ next: () => {} }),
    b = hidden.subscribe({ next: () => {} });
  const result = Promise.resolve({ data: { receiptVersion: 2 } }) as ReturnType<
    typeof visible.refetch
  >;
  result.retain = () => result;
  const seen = jest.spyOn(visible, 'refetch').mockReturnValue(result),
    unseen = jest.spyOn(hidden, 'refetch').mockReturnValue(result);
  try {
    await renderHook(() => usePushNotifications());
    await act(async () =>
      mockReceived({
        request: { content: { data: { bookingId: 'b' } } },
      } as unknown as Notifications.Notification),
    );
    expect(seen).toHaveBeenCalledTimes(1);
    expect(unseen).not.toHaveBeenCalled();
  } finally {
    a.unsubscribe();
    b.unsubscribe();
    seen.mockRestore();
    unseen.mockRestore();
  }
});

it.each(['booking.chat.message', 'enrollment.chat.message'])(
  'silences foreground chat system presentation for %s',
  async (notificationType) => {
    const handler = (Notifications.setNotificationHandler as jest.Mock).mock.calls[0][0];
    await expect(
      handler.handleNotification({ request: { content: { data: { notificationType } } } }),
    ).resolves.toEqual({
      shouldShowBanner: false,
      shouldShowList: false,
      shouldPlaySound: false,
      shouldSetBadge: false,
    });
  },
);

it('opens the driver papers when a document review push is tapped', async () => {
  await renderHook(() => usePushNotifications());
  const respond = (Notifications.addNotificationResponseReceivedListener as jest.Mock).mock
    .lastCall[0];
  await act(async () =>
    respond({
      notification: {
        request: {
          identifier: 'document-review',
          content: {
            title: 'CCCD bị từ chối',
            data: { notificationType: 'driver.document.rejected', driverProfileId: 'p' },
          },
        },
      },
    }),
  );
  expect(mockRouter.push).toHaveBeenCalledWith('/driver-onboarding');
});
