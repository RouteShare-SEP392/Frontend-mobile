import type { ApolloLink } from '@apollo/client';
import { CombinedGraphQLErrors, ServerError } from '@apollo/client/errors';
import { apolloClient } from '@/graphql/apollo-client';

let mockHandleError: (options: {
  error: unknown;
  operation: Pick<ApolloLink.Operation, 'operationName'> &
    Partial<Pick<ApolloLink.Operation, 'operationType'>>;
}) => void;
jest.mock('@apollo/client/link/error', () => {
  const { ErrorLink } = jest.requireActual('@apollo/client/link/error');
  return {
    ErrorLink: jest.fn((handler) => {
      mockHandleError = handler;
      return new ErrorLink(handler);
    }),
  };
});
jest.mock('@/lib/storage', () => ({ authStorage: { getItem: jest.fn() } }));
jest.mock('@/config/env', () => ({ ENV: { GRAPHQL_ENDPOINT: 'http://localhost:3000/graphql' } }));

describe('Apollo sign-in logging', () => {
  afterEach(() => jest.restoreAllMocks());

  it('does not report a wrong-credentials response as a system error', () => {
    expect(apolloClient).toBeDefined();
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    mockHandleError({
      operation: { operationName: 'SignIn' },
      error: new CombinedGraphQLErrors({
        errors: [
          {
            message: 'Email/Số điện thoại hoặc mật khẩu không chính xác.',
            path: ['signIn'],
            extensions: { code: 'BAD_REQUEST' },
          },
        ],
      }),
    });
    expect(log).not.toHaveBeenCalled();
  });

  it.each([
    ['SignIn', 'INTERNAL_SERVER_ERROR'],
    ['CreateBooking', 'BAD_REQUEST'],
  ])('keeps central diagnostics for %s / %s', (operationName, code) => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    mockHandleError({
      operation: { operationName },
      error: new CombinedGraphQLErrors({
        errors: [
          {
            message: 'Yêu cầu không thành công.',
            path: [operationName === 'SignIn' ? 'signIn' : 'createBooking'],
            extensions: { code },
          },
        ],
      }),
    });
    expect(log).toHaveBeenCalledTimes(1);
  });

  it('does not report an ended active trip as a system error', () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    mockHandleError({
      operation: { operationName: 'ActiveTrip' },
      error: new CombinedGraphQLErrors({
        errors: [
          {
            message: 'Không tìm thấy chuyến đang diễn ra.',
            path: ['activeTrip'],
            extensions: { code: 'BAD_REQUEST' },
          },
        ],
      }),
    });
    expect(log).not.toHaveBeenCalled();
  });

  it.each([
    ['BoardBooking', 'BAD_REQUEST', 'Mã đón không chính xác.'],
    ['ArriveAtPickup', 'CONFLICT', 'Xe chưa đến gần điểm đón.'],
    ['CompleteTrip', 'FORBIDDEN', 'Bạn không có quyền kết thúc chuyến này.'],
  ])(
    'does not report a refused journey action %s / %s as a system error',
    (operationName, code, message) => {
      const log = jest.spyOn(console, 'error').mockImplementation(() => {});
      mockHandleError({
        operation: { operationName },
        error: new CombinedGraphQLErrors({ errors: [{ message, extensions: { code } }] }),
      });
      expect(log).not.toHaveBeenCalled();
    },
  );

  it('keeps diagnostics for an unavailable journey service', () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    mockHandleError({
      operation: { operationName: 'BoardBooking' },
      error: new CombinedGraphQLErrors({
        errors: [
          { message: 'Dịch vụ tạm gián đoạn.', extensions: { code: 'SERVICE_UNAVAILABLE' } },
        ],
      }),
    });
    expect(log).toHaveBeenCalledTimes(1);
  });

  it('keeps diagnostics for an active trip server failure', () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    mockHandleError({
      operation: { operationName: 'ActiveTrip' },
      error: new CombinedGraphQLErrors({
        errors: [
          {
            message: 'Lỗi hệ thống.',
            path: ['activeTrip'],
            extensions: { code: 'INTERNAL_SERVER_ERROR' },
          },
        ],
      }),
    });
    expect(log).toHaveBeenCalledTimes(1);
  });

  it('keeps network failure diagnostics', () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    mockHandleError({
      operation: { operationName: 'SignIn' },
      error: new Error('Network unavailable'),
    });
    expect(log).toHaveBeenCalledTimes(1);
  });

  it.each(['MyPublishedTrips', 'MyBookings', 'MyTripPendingBookingCounts', 'MyChatInbox'])(
    'logs the final gateway status for %s without opening LogBox',
    (operationName) => {
      const log = jest.spyOn(console, 'error').mockImplementation(() => {});
      const info = jest.spyOn(console, 'info').mockImplementation(() => {});
      mockHandleError({
        operation: { operationName, operationType: 'query' },
        error: new ServerError('Bad gateway', {
          response: new Response(null, { status: 502 }),
          bodyText: '',
        }),
      });
      expect(log).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(expect.stringContaining('HTTP 502 after retry'));
    },
  );
});
