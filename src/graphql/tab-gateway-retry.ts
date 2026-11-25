import type { ApolloLink } from '@apollo/client';
import { ServerError } from '@apollo/client/errors';
import { RetryLink } from '@apollo/client/link/retry';

const TAB_QUERIES = new Set([
  'MyPublishedTrips',
  'MyBookings',
  'MyTripPendingBookingCounts',
  'MyChatInbox',
]);

export function isTabGatewayError(
  error: unknown,
  operation: Pick<ApolloLink.Operation, 'operationType' | 'operationName'>,
): error is ServerError {
  return (
    operation.operationType === 'query' &&
    TAB_QUERIES.has(operation.operationName ?? '') &&
    ServerError.is(error) &&
    (error.statusCode === 502 || error.statusCode === 503 || error.statusCode === 504)
  );
}

export const tabGatewayRetryLink = new RetryLink({
  attempts: { max: 2, retryIf: isTabGatewayError },
  delay: { initial: 350 },
});
