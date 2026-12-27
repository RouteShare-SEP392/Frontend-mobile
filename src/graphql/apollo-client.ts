import { ApolloClient, InMemoryCache, createHttpLink, from, ApolloLink } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { ErrorLink } from '@apollo/client/link/error';
import { CombinedGraphQLErrors, CombinedProtocolErrors } from '@apollo/client/errors';
import { tap } from 'rxjs';
import { authStorage } from '@/lib/storage';
import { ENV } from '@/config/env';
import { isAccountLockedError, reportAccountLocked } from '@/lib/account-lock';
import { getSignInRejectionMessage } from '@/lib/sign-in-errors';
import { sessionBoundary } from './session-boundary';
import { isTabGatewayError, tabGatewayRetryLink } from './tab-gateway-retry';

const httpLink = createHttpLink({
  uri: ENV.GRAPHQL_ENDPOINT,
});

const authLink = setContext(async (_, { headers }) => {
  try {
    const token = await authStorage.getItem('routeshare_jwt_token');
    return {
      headers: {
        ...headers,
        authorization: token ? `Bearer ${token}` : '',
      },
    };
  } catch (error) {
    console.error('[Apollo Auth Link Error]: Failed to retrieve token', error);
    return { headers };
  }
});

// Development request & response logging link
const loggingLink = new ApolloLink((operation, forward) => {
  const isDev = typeof __DEV__ !== 'undefined' ? __DEV__ : process.env.NODE_ENV !== 'production';
  if (!isDev) {
    return forward(operation);
  }

  const opName = operation.operationName || 'UnnamedOperation';
  const startTime = Date.now();

  if (typeof console.groupCollapsed === 'function') {
    console.groupCollapsed(`%c🚀 [GQL Req] ${opName}`, 'color: #2563eb; font-weight: bold;');
    console.log('Thông tin:', { operation: opName });
    console.groupEnd();
  } else {
    console.log(`🚀 [GQL Req] ${opName}`);
  }

  return forward(operation).pipe(
    tap({
      next: (response) => {
        const duration = Date.now() - startTime;
        if (typeof console.groupCollapsed === 'function') {
          console.groupCollapsed(
            `%c✅ [GQL Res] ${opName} (+${duration}ms)`,
            'color: #16a34a; font-weight: bold;',
          );
          console.log('Kết quả:', {
            hasData: Boolean(response.data),
            errorCount: response.errors?.length ?? 0,
          });
          if (response.errors) {
            console.log('Số lỗi:', response.errors.length);
          }
          console.groupEnd();
        } else {
          console.log(`✅ [GQL Res] ${opName} (+${duration}ms)`);
        }
      },
    }),
  );
});

// Expected business rejections whose screen already shows the server's Vietnamese message:
// a trip that ended while polling, or a journey action refused (wrong boarding code, too far away…).
const JOURNEY_REJECTIONS = ['BAD_REQUEST', 'CONFLICT', 'FORBIDDEN', 'NOT_FOUND'];
const SCREEN_OWNED_REJECTIONS: Record<string, string[]> = {
  ActiveTrip: ['BAD_REQUEST', 'NOT_FOUND', 'FORBIDDEN'],
  ArriveAtPickup: JOURNEY_REJECTIONS,
  BoardBooking: JOURNEY_REJECTIONS,
  AlightBooking: JOURNEY_REJECTIONS,
  ReportPassengerAbsence: JOURNEY_REJECTIONS,
  ArriveAtRest: JOURNEY_REJECTIONS,
  DepartRest: JOURNEY_REJECTIONS,
  CompleteTrip: JOURNEY_REJECTIONS,
};

const errorLink = new ErrorLink(({ error, operation }) => {
  const opName = operation?.operationName || 'UnnamedOperation';

  if (opName === 'SignIn' && getSignInRejectionMessage(error)) return;
  if (isAccountLockedError(error)) {
    reportAccountLocked();
    return;
  }
  if (isTabGatewayError(error, operation)) {
    // The screen owns retry UI. Keep the status in the console without blocking navigation.
    console.info(`[Network / Link Error] [${opName}]: HTTP ${error.statusCode} after retry`);
    return;
  }
  const expected = SCREEN_OWNED_REJECTIONS[opName];
  if (
    expected &&
    CombinedGraphQLErrors.is(error) &&
    error.errors.every((e) => expected.includes(String(e.extensions?.code)))
  )
    return;

  if (CombinedGraphQLErrors.is(error)) {
    error.errors.forEach(({ message, path, extensions }) => {
      console.error(
        `[GraphQL Error] [${opName}] | Message: ${message}` +
          (path ? ` | Path: ${JSON.stringify(path)}` : '') +
          (extensions?.code ? ` | Code: ${extensions.code}` : ''),
      );
    });
  } else if (CombinedProtocolErrors.is(error)) {
    error.errors.forEach(({ message, extensions }) => {
      console.error(
        `[Protocol Error] [${opName}] | Message: ${message} | Extensions: ${JSON.stringify(extensions)}`,
      );
    });
  } else {
    console.error(`[Network / Link Error] [${opName}]:`, error);
  }
});

export const apolloClient = new ApolloClient({
  link: from([
    sessionBoundary.link,
    errorLink,
    loggingLink,
    tabGatewayRetryLink,
    authLink,
    httpLink,
  ]),
  cache: new InMemoryCache(),
  devtools: { enabled: typeof window !== 'undefined' && typeof window.navigator !== 'undefined' },
});
