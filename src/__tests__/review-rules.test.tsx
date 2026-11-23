import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import TripReviewsScreen from '../../app/trip-reviews';
import { BookingReviewAction } from '@/components/reviews/booking-review-action';
import { PassengerReviewModal } from '@/components/reviews/passenger-review-modal';
import { ProfileRatingSummary } from '@/components/profile/profile-rating-summary';
import {
  canSubmitReview,
  displayRating,
  REVIEW_UNAVAILABLE_TEXT,
  ratingUnavailableLabel,
} from '@/lib/review-rules';
import type { ReviewOpportunity } from '@/types/review';
import { adaptDriverCard } from '@/lib/trip-detail-adapter';
import { adaptSearchMatches } from '@/lib/trip-search-adapter';
import type { TripDetail } from '@/types/trip-detail';

const mockMutate = jest.fn(async () => ({}));
const mockRefetch = jest.fn(async () => ({}));
const mockRefetchQueries = jest.fn(async () => []);
const mockClient = { mutate: mockMutate, refetchQueries: mockRefetchQueries };
jest.setTimeout(20000);
let mockQueryData: Record<string, unknown> = {};
jest.mock('@apollo/client/react', () => ({
  useApolloClient: () => mockClient,
  useQuery: () => ({ data: mockQueryData, loading: false, refetch: mockRefetch }),
}));
jest.mock('expo-router', () => ({
  useIsFocused: () => false,
  useLocalSearchParams: () => ({ tripId: '00000000-0000-0000-0000-000000000001' }),
  useRouter: () => ({ replace: jest.fn(), push: jest.fn() }),
}));
jest.mock('@/context/auth.context', () => ({ useAuth: () => ({ user: { id: 'u' } }) }));

const opportunity = (over: Partial<ReviewOpportunity> = {}): ReviewOpportunity => ({
  invitationId: null,
  bookingId: 'b1',
  tripId: 't',
  role: 'PASSENGER',
  revieweeName: 'Khách A',
  seats: 1,
  pickupLabel: 'A',
  dropoffLabel: 'B',
  canReview: true,
  alreadyReviewed: false,
  ...over,
});

beforeEach(() => {
  jest.clearAllMocks();
  mockQueryData = {};
});

describe('review rules', () => {
  it('requires stars, and a non-blank reason at 2 stars or less', () => {
    const draft = { feedbackCodes: [], comment: '' };
    expect(canSubmitReview({ ...draft, rating: 0 })).toBe(false);
    expect(canSubmitReview({ ...draft, rating: 2 })).toBe(false);
    expect(canSubmitReview({ ...draft, rating: 2, comment: '   ' })).toBe(false);
    expect(canSubmitReview({ ...draft, rating: 2, comment: 'Đến trễ' })).toBe(true);
    expect(canSubmitReview({ ...draft, rating: 3 })).toBe(true);
    for (const rating of [-1, 1.5, 6, NaN, Infinity]) {
      expect(canSubmitReview({ ...draft, rating })).toBe(false);
    }
    expect(canSubmitReview({ ...draft, rating: 5, comment: 'a'.repeat(501) })).toBe(false);
  });

  it('does not present the default score as earned', () => {
    expect(displayRating(5, 0)).toBeNull();
    expect(displayRating(undefined, 3)).toBeNull();
    expect(displayRating(4.75, 3)).toBe('4.8');
    expect(displayRating(5, undefined)).toBeNull();
    expect(ratingUnavailableLabel(undefined)).toBe('Chưa tải được đánh giá');
  });
  it('preserves actual review counts independently of rides in both adapters', () => {
    const trip = {
      id: 't',
      stops: [],
      driver: { fullName: 'A', ratingAsDriver: 4.5, totalRidesAsDriver: 0, reviewCountAsDriver: 2 },
    } as unknown as TripDetail;
    expect(adaptDriverCard(trip).reviewCount).toBe(2);
    expect(
      adaptSearchMatches([
        {
          trip,
          isBestMatch: true,
          nearestPickupDistanceKm: 0,
          nearestDropoffDistanceKm: 0,
          nearestPickupLabel: '',
        },
      ])[0].driver.reviewCount,
    ).toBe(2);
    trip.driver!.reviewCountAsDriver = undefined;
    trip.driver!.totalRidesAsDriver = 20;
    expect(adaptDriverCard(trip).reviewCount).toBeUndefined();
    expect(
      adaptSearchMatches([
        {
          trip,
          isBestMatch: true,
          nearestPickupDistanceKm: 0,
          nearestDropoffDistanceKm: 0,
          nearestPickupLabel: '',
        },
      ])[0].driver.reviewCount,
    ).toBeUndefined();
  });
});

describe('passenger review', () => {
  it('blocks a low rating until a reason is given and drops praise tags', async () => {
    const ui = await render(
      <PassengerReviewModal opportunity={opportunity()} onClose={jest.fn()} />,
    );
    await fireEvent.press(ui.getByLabelText('5 sao'));
    await fireEvent.press(ui.getByText('Xe sạch sẽ'));
    await fireEvent.press(ui.getByLabelText('1 sao'));
    expect(ui.queryByText('Xe sạch sẽ')).toBeNull();

    await fireEvent.press(ui.getByText('Gửi đánh giá'));
    expect(mockMutate).not.toHaveBeenCalled();

    await fireEvent.changeText(ui.getByLabelText('Lý do đánh giá thấp, bắt buộc'), ' Đến trễ ');
    await fireEvent.press(ui.getByText('Gửi đánh giá'));
    await waitFor(() => expect(mockMutate).toHaveBeenCalledTimes(1));
    expect(mockRefetchQueries).toHaveBeenCalledWith(expect.objectContaining({ include: 'active' }));
    expect(mockMutate).toHaveBeenCalledWith(
      expect.objectContaining({
        variables: {
          input: { bookingId: 'b1', rating: 1, feedbackCodes: [], comment: 'Đến trễ' },
        },
      }),
    );
  });

  it('tells the passenger when the review is unavailable', async () => {
    mockQueryData = { bookingReviewState: opportunity({ canReview: false }) };
    const ui = await render(<BookingReviewAction bookingId="b1" autoInvite={false} />);
    expect(ui.getByText(REVIEW_UNAVAILABLE_TEXT)).toBeTruthy();
    expect(ui.queryByText('Đánh giá tài xế')).toBeNull();
  });
});

describe('driver batch review', () => {
  it('keeps committed success distinct from candidate refresh failure', async () => {
    mockQueryData = { tripReviewCandidates: [opportunity({ role: 'DRIVER' })] };
    mockRefetch.mockRejectedValueOnce(new Error('offline'));
    const ui = await render(<TripReviewsScreen />);
    await fireEvent.press(ui.getByLabelText('5 sao'));
    await fireEvent.press(ui.getByText('Gửi 1 đánh giá'));
    await waitFor(() =>
      expect(
        ui.getByText('Đã gửi đánh giá. Chưa tải lại được danh sách, vui lòng thử tải lại.'),
      ).toBeTruthy(),
    );
    expect(mockMutate).toHaveBeenCalledTimes(1);
  });
  const candidates = () => [
    opportunity({ role: 'DRIVER' }),
    opportunity({ role: 'DRIVER', bookingId: 'b2', revieweeName: 'Khách B' }),
    opportunity({ role: 'DRIVER', bookingId: 'b3', revieweeName: 'Khách C', canReview: false }),
  ];

  it('offers no form for an unavailable passenger', async () => {
    mockQueryData = { tripReviewCandidates: candidates() };
    const ui = await render(<TripReviewsScreen />);
    expect(ui.getAllByLabelText('1 sao')).toHaveLength(2);
    expect(ui.getByText(REVIEW_UNAVAILABLE_TEXT)).toBeTruthy();
  });

  it('submits only the selected booking holder, not every passenger or seat', async () => {
    mockQueryData = { tripReviewCandidates: candidates() };
    const ui = await render(<TripReviewsScreen />);
    await fireEvent.press(ui.getAllByLabelText('5 sao')[0]);
    await fireEvent.press(ui.getByText('Gửi 1 đánh giá'));
    await waitFor(() => expect(mockMutate).toHaveBeenCalledTimes(1));
    expect(mockMutate).toHaveBeenCalledWith(
      expect.objectContaining({
        variables: {
          input: {
            tripId: '00000000-0000-0000-0000-000000000001',
            entries: [{ bookingId: 'b1', rating: 5, feedbackCodes: [], comment: undefined }],
          },
        },
      }),
    );
  });

  it('names who still needs a reason and blocks the whole batch', async () => {
    mockQueryData = { tripReviewCandidates: candidates() };
    const ui = await render(<TripReviewsScreen />);
    await fireEvent.press(ui.getAllByLabelText('5 sao')[0]);
    await fireEvent.press(ui.getAllByLabelText('2 sao')[1]);
    expect(ui.getByText('Cần nhập lý do đánh giá thấp cho: Khách B')).toBeTruthy();

    await fireEvent.press(ui.getByText('Gửi 2 đánh giá'));
    expect(mockMutate).not.toHaveBeenCalled();

    await fireEvent.changeText(
      ui.getByLabelText('Lý do đánh giá thấp, bắt buộc'),
      'Không đến đúng giờ',
    );
    await fireEvent.press(ui.getByText('Gửi 2 đánh giá'));
    await waitFor(() => expect(mockMutate).toHaveBeenCalledTimes(1));
    const { variables } = (mockMutate.mock.calls as unknown as [{ variables: any }][])[0][0];
    expect(variables.input.entries.map((e: { bookingId: string }) => e.bookingId)).toEqual([
      'b1',
      'b2',
    ]);
  });
});

describe('profile rating', () => {
  const user = {
    ratingAsDriver: 4.75,
    reviewCountAsDriver: 12,
    totalRidesAsDriver: 0,
    ratingAsPassenger: 5,
    reviewCountAsPassenger: 0,
    totalRidesAsPassenger: 20,
  };

  it('separates roles and hides the default score', async () => {
    const ui = await render(<ProfileRatingSummary user={user} showDriver />);
    expect(ui.getByText('4.8')).toBeTruthy();
    expect(ui.getByText('· 12 đánh giá')).toBeTruthy();
    expect(ui.getByText('Chưa có đánh giá')).toBeTruthy();
  });

  it('shows only the passenger line for a non-driver', async () => {
    const ui = await render(<ProfileRatingSummary user={user} showDriver={false} />);
    expect(ui.queryByText('Tài xế:')).toBeNull();
    expect(ui.getByText('Hành khách:')).toBeTruthy();
  });
});
