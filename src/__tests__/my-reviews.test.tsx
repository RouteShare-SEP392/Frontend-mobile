import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import MyReviewsScreen from '../../app/my-reviews';
import { MY_REVIEWS } from '@/graphql/queries/review.queries';
const mockPush = jest.fn();
const mockRefetch = jest.fn(async () => ({}));
const mockFetchMore = jest.fn(async () => ({}));
let mockError: Error | undefined;
let mockData: Record<string, unknown> | undefined;
let mockBookingId: string | undefined;
const mockUseQuery = jest.fn((_query: unknown, _options: unknown) => ({
  data: mockData,
  error: mockError,
  loading: false,
  refetch: mockRefetch,
  fetchMore: mockFetchMore,
}));
jest.mock('@apollo/client/react', () => ({
  useQuery: (q: unknown, o: unknown) => mockUseQuery(q, o),
}));
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, back: jest.fn() }),
  useLocalSearchParams: () => ({ bookingId: mockBookingId }),
}));
jest.mock('@/context/auth.context', () => ({ useAuth: () => ({ user: { id: 'me' } }) }));
jest.mock('@/hooks/use-screen-visible', () => ({ useScreenVisible: () => true }));
const item = {
  id: 'r',
  bookingId: '00000000-0000-0000-0000-000000000001',
  tripId: 't',
  role: 'PASSENGER',
  revieweeName: 'Tài xế A',
  rating: 2,
  feedbackCodes: [],
  comment: 'Xe đến trễ',
  createdAt: '2026-11-04T01:00:00Z',
  plannedPickupTime: '2026-11-03T01:00:00Z',
  pickupLabel: 'FPT',
  dropoffLabel: 'Thủ Đức',
  seats: 2,
};
beforeEach(() => {
  jest.clearAllMocks();
  mockError = undefined;
  mockBookingId = undefined;
  mockData = { myReviews: { items: [item], hasNextPage: true, endCursor: 'next' } };
});
jest.setTimeout(20000);
it('shows submitted stars and reason read-only, uses private no-cache data and opens the booking', async () => {
  const ui = await render(<MyReviewsScreen />);
  expect(ui.getByText('Xe đến trễ')).toBeTruthy();
  expect(ui.getByText('Tài xế')).toBeTruthy();
  expect(ui.getByText('FPT → Thủ Đức')).toBeTruthy();
  expect(ui.getByText(' · 03 Th11 2026')).toBeTruthy();
  expect(ui.getByText('Tháng 11 2026')).toBeTruthy();
  expect(ui.queryByText(/Đã gửi/)).toBeNull();
  expect(ui.queryByText('Xem chuyến đi →')).toBeNull();
  expect(ui.queryByText('Gửi đánh giá')).toBeNull();
  expect(mockUseQuery).toHaveBeenCalledWith(
    MY_REVIEWS,
    expect.objectContaining({ fetchPolicy: 'no-cache' }),
  );
  await fireEvent.press(ui.getByLabelText('Xem chuyến đã đánh giá Tài xế A, 2 trên 5 sao'));
  expect(mockPush).toHaveBeenCalledWith({
    pathname: '/booking/[id]',
    params: { id: item.bookingId },
  });
  await fireEvent.press(ui.getByLabelText('Xem thêm đánh giá'));
  expect(mockFetchMore).toHaveBeenCalledWith(
    expect.objectContaining({ variables: { after: 'next' }, updateQuery: expect.any(Function) }),
  );
});
it('takes a driver back to their trip rather than the passenger booking screen', async () => {
  mockData = {
    myReviews: {
      items: [
        {
          ...item,
          role: 'DRIVER',
          revieweeName: 'Khách B',
          feedbackCodes: ['ON_TIME'],
          comment: null,
        },
      ],
      hasNextPage: false,
      endCursor: null,
    },
  };
  const ui = await render(<MyReviewsScreen />);
  expect(ui.getByText('Hành khách')).toBeTruthy();
  expect(ui.queryByText('Bạn đánh giá hành khách')).toBeNull();
  expect(ui.queryByText('Không có nhận xét bổ sung.')).toBeNull();
  expect(ui.getByText('Đúng giờ')).toBeTruthy();
  await fireEvent.press(ui.getByLabelText('Xem chuyến đã đánh giá Khách B, 2 trên 5 sao'));
  expect(mockPush).toHaveBeenCalledWith({
    pathname: '/published-trip-detail',
    params: { id: item.tripId },
  });
});
it('keeps errors distinct from an empty history and retries without sending a review', async () => {
  mockData = undefined;
  mockError = new Error('offline');
  const ui = await render(<MyReviewsScreen />);
  expect(ui.queryByText('Chưa có đánh giá đã gửi')).toBeNull();
  await fireEvent.press(ui.getByLabelText('Tải lại đánh giá'));
  expect(mockRefetch).toHaveBeenCalled();
  mockError = undefined;
  mockData = { myReviews: { items: [], hasNextPage: false, endCursor: null } };
  await ui.rerender(<MyReviewsScreen />);
  expect(ui.getByText('Chưa có đánh giá đã gửi')).toBeTruthy();
});

it('groups reviews by trip month and shortens long place names the same way', async () => {
  mockData = {
    myReviews: {
      items: [
        { ...item, id: 'a', plannedPickupTime: '2026-11-03T01:00:00Z' },
        {
          ...item,
          id: 'b',
          pickupLabel: 'Chợ, Tân Thới Hiệp, Quận 12, Hồ Chí Minh',
          dropoffLabel: 'Trường Đại học FPT, Khu Công nghệ cao, Thủ Đức',
          plannedPickupTime: '2026-10-20T01:00:00Z',
        },
      ],
      hasNextPage: false,
      endCursor: null,
    },
  };
  const ui = await render(<MyReviewsScreen />);
  expect(ui.getByText('Tháng 11 2026')).toBeTruthy();
  expect(ui.getByText('Tháng 10 2026')).toBeTruthy();
  expect(ui.getByText('Chợ, Tân Thới Hiệp → Trường Đại học FPT')).toBeTruthy();
});
