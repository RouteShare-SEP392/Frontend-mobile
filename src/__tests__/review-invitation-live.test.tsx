import React from 'react';
import { AppState } from 'react-native';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { ReviewInvitationHost } from '@/components/reviews/review-invitation-host';
import { rememberReviewShown } from '@/lib/review-invitation-memory';
let mockUserId = 'u';
jest.mock('@/lib/storage', () => {
  const data = new Map<string, string>();
  return {
    authStorage: {
      getItem: async (key: string) => data.get(key) ?? null,
      setItem: async (key: string, value: string) => {
        data.set(key, value);
      },
    },
  };
});
const mockClient = {
  query: jest.fn(async () => ({ data: { myReviewInvitations: [] } })),
  mutate: jest.fn(async () => ({})),
};
let mockData: { myReviewInvitations: Record<string, unknown>[] } = { myReviewInvitations: [] };
jest.mock('@apollo/client/react', () => ({
  useApolloClient: () => mockClient,
  useQuery: () => ({ data: mockData }),
}));
jest.mock('expo-router', () => ({
  useIsFocused: () => true,
  useRouter: () => ({ push: jest.fn() }),
}));
jest.mock('@/context/auth.context', () => ({ useAuth: () => ({ user: { id: mockUserId } }) }));
jest.mock('@/components/reviews/passenger-review-modal', () => ({
  PassengerReviewModal: ({
    opportunity,
    onShown,
  }: {
    opportunity: { bookingId: string };
    onShown?: () => void;
  }) => {
    const React = jest.requireActual('react');
    const { TextInput } = jest.requireActual('react-native');
    const [draft, setDraft] = React.useState('');
    const shown = React.useRef(onShown);
    React.useEffect(() => {
      shown.current?.();
    }, []);
    const element = React['createElement'];
    return element(TextInput, {
      accessibilityLabel: 'Draft ' + opportunity.bookingId,
      value: draft,
      onChangeText: setDraft,
    });
  },
}));
it('opens a newly received invitation while Home stays mounted and preserves an open draft across refresh', async () => {
  Object.defineProperty(AppState, 'currentState', { value: 'active', configurable: true });
  const ui = await render(<ReviewInvitationHost />);
  expect(ui.queryByLabelText('Draft b')).toBeNull();
  mockData = {
    myReviewInvitations: [
      { invitationId: 'inv-live', bookingId: 'b', tripId: 't', role: 'PASSENGER', canReview: true },
    ],
  };
  await ui.rerender(<ReviewInvitationHost />);
  await waitFor(() => expect(ui.getByLabelText('Draft b')).toBeTruthy());
  await fireEvent.changeText(ui.getByLabelText('Draft b'), 'Xe sạch, tài xế nhiệt tình');
  mockData = { myReviewInvitations: [] };
  await ui.rerender(<ReviewInvitationHost />);
  expect(ui.getByLabelText('Draft b').props.value).toBe('Xe sạch, tài xế nhiệt tình');
});

it('suppresses a durably remembered invitation and retries its server acknowledgment', async () => {
  await rememberReviewShown('u', 'inv-recovered');
  mockClient.mutate.mockClear();
  mockData = {
    myReviewInvitations: [
      {
        invitationId: 'inv-recovered',
        bookingId: 'recovered',
        tripId: 't2',
        role: 'PASSENGER',
        canReview: true,
      },
    ],
  };
  const ui = await render(<ReviewInvitationHost />);
  await waitFor(() =>
    expect(mockClient.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ variables: { invitationId: 'inv-recovered' } }),
    ),
  );
  expect(ui.queryByLabelText('Draft recovered')).toBeNull();
});

it('retries failed recovery once on a later result without reopening the invitation', async () => {
  await rememberReviewShown('u', 'inv-offline');
  mockClient.mutate.mockClear();
  mockClient.mutate.mockRejectedValueOnce(new Error('offline'));
  const invitation = {
    invitationId: 'inv-offline',
    bookingId: 'offline',
    tripId: 't3',
    role: 'PASSENGER',
    canReview: true,
  };
  mockData = { myReviewInvitations: [invitation] };
  const ui = await render(<ReviewInvitationHost />);
  await waitFor(() => expect(mockClient.mutate).toHaveBeenCalledTimes(1));
  expect(ui.queryByLabelText('Draft offline')).toBeNull();
  mockData = { myReviewInvitations: [{ ...invitation }] };
  await ui.rerender(<ReviewInvitationHost />);
  await waitFor(() => expect(mockClient.mutate).toHaveBeenCalledTimes(2));
  expect(ui.queryByLabelText('Draft offline')).toBeNull();
});

it('isolates durable invitation suppression by recipient when switching accounts', async () => {
  await rememberReviewShown('u', 'inv-account');
  mockData = {
    myReviewInvitations: [
      {
        invitationId: 'inv-account',
        bookingId: 'account',
        tripId: 't4',
        role: 'PASSENGER',
        canReview: true,
      },
    ],
  };
  const ui = await render(<ReviewInvitationHost />);
  await waitFor(() =>
    expect(mockClient.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ variables: { invitationId: 'inv-account' } }),
    ),
  );
  expect(ui.queryByLabelText('Draft account')).toBeNull();
  mockUserId = 'another-user';
  await ui.rerender(<ReviewInvitationHost />);
  await waitFor(() => expect(ui.getByLabelText('Draft account')).toBeTruthy());
  mockUserId = 'u';
});
