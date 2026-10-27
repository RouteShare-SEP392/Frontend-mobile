import React from 'react';
import { AppState } from 'react-native';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { ReviewInvitationHost } from '@/components/reviews/review-invitation-host';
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
jest.mock('@/context/auth.context', () => ({ useAuth: () => ({ user: { id: 'u' } }) }));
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
