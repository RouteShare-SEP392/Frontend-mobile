import React, { useMemo } from 'react';
import { useAuth } from '@clerk/clerk-expo';
import { ApolloProvider } from '@apollo/client/react';
import { createApolloClient } from './apollo-client';

interface Props {
  children: React.ReactNode;
}

export function ApolloProviderWithClerk({ children }: Props) {
  const { getToken } = useAuth();

  const client = useMemo(() => {
    return createApolloClient(getToken);
  }, [getToken]);

  return <ApolloProvider client={client}>{children}</ApolloProvider>;
}
