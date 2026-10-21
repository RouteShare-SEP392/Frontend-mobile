import { CombinedGraphQLErrors } from '@apollo/client/errors';
import { apolloClient } from '@/graphql/apollo-client';

let mockHandleError: (options: { error: unknown; operation: { operationName: string } }) => void;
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

  it('keeps network failure diagnostics', () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    mockHandleError({
      operation: { operationName: 'SignIn' },
      error: new Error('Network unavailable'),
    });
    expect(log).toHaveBeenCalledTimes(1);
  });
});
