import { ApolloClient, InMemoryCache, createHttpLink } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { ENV } from '@/config/env';

/**
 * Creates an Apollo Client instance configured to attach Clerk session tokens
 * automatically to the GraphQL Authorization header.
 */
export const createApolloClient = (
  getToken: () => Promise<string | null>,
) => {
  const httpLink = createHttpLink({
    uri: ENV.GRAPHQL_ENDPOINT,
  });

  const authLink = setContext(async (_, { headers }) => {
    try {
      const token = await getToken();
      return {
        headers: {
          ...headers,
          authorization: token ? `Bearer ${token}` : '',
        },
      };
    } catch (error) {
      console.error('[Apollo Auth Link Error]: Failed to retrieve Clerk token', error);
      return { headers };
    }
  });

  return new ApolloClient({
    link: authLink.concat(httpLink),
    cache: new InMemoryCache(),
  });
};
