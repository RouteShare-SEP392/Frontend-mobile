import { ApolloClient, InMemoryCache, createHttpLink, from, ApolloLink } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { ErrorLink } from '@apollo/client/link/error';
import { CombinedGraphQLErrors, CombinedProtocolErrors } from '@apollo/client/errors';
import { tap } from 'rxjs';
import { authStorage } from '@/lib/storage';
import { ENV } from '@/config/env';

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

// Helper to mask passwords in variables while preserving OTP and other debug values
function sanitizeVariables(vars: any): any {
  if (!vars || typeof vars !== 'object') return vars;
  const sanitized: Record<string, any> = Array.isArray(vars) ? [...vars] : { ...vars };
  for (const key of Object.keys(sanitized)) {
    if (/password/i.test(key)) {
      sanitized[key] = '***MASKED***';
    } else if (typeof sanitized[key] === 'object' && sanitized[key] !== null) {
      sanitized[key] = sanitizeVariables(sanitized[key]);
    }
  }
  return sanitized;
}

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
    console.log('Variables:', sanitizeVariables(operation.variables));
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
          console.log('Data:', response.data);
          if (response.errors) {
            console.log('Errors:', response.errors);
          }
          console.groupEnd();
        } else {
          console.log(`✅ [GQL Res] ${opName} (+${duration}ms)`);
        }
      },
    }),
  );
});

const errorLink = new ErrorLink(({ error, operation }) => {
  const opName = operation?.operationName || 'UnnamedOperation';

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
  link: from([errorLink, loggingLink, authLink, httpLink]),
  cache: new InMemoryCache(),
});
