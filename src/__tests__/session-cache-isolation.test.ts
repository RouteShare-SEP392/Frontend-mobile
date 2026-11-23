import { ApolloClient, ApolloLink, InMemoryCache, gql } from '@apollo/client';
import { Observable, type Subscriber } from 'rxjs';
import { createSessionBoundary } from '@/graphql/session-boundary';

const QUERY = gql`
  query MyTrips {
    myPublishedTrips {
      id
      __typename
    }
  }
`;
const dataFor = (id: string) => ({ myPublishedTrips: [{ __typename: 'Trip', id }] });

it('clears account A and discards its delayed response after account B loads', async () => {
  const boundary = createSessionBoundary();
  const cache = new InMemoryCache();
  const requests: Subscriber<{ data: ReturnType<typeof dataFor> }>[] = [];
  const client = new ApolloClient({
    devtools: { enabled: false },
    cache,
    link: ApolloLink.from([
      boundary.link,
      new ApolloLink(
        () =>
          new Observable((observer) => {
            requests.push(observer);
          }),
      ),
    ]),
  });
  cache.writeQuery({ query: QUERY, data: dataFor('account-A') });
  const oldFailure = client
    .query({ query: QUERY, fetchPolicy: 'network-only' })
    .catch((cause: unknown) => cause);
  expect(requests).toHaveLength(1);
  const revision = boundary.begin();
  await client.clearStore();
  expect(await oldFailure).toBeInstanceOf(Error);
  expect(cache.readQuery({ query: QUERY })).toBeNull();
  boundary.finish(revision);
  const nextRequest = client.query({ query: QUERY, fetchPolicy: 'network-only' });
  expect(requests).toHaveLength(2);
  requests[1].next({ data: dataFor('account-B') });
  requests[1].complete();
  expect((await nextRequest).data).toEqual(dataFor('account-B'));
  requests[0].next({ data: dataFor('late-account-A') });
  requests[0].complete();
  expect(cache.readQuery({ query: QUERY })).toEqual(dataFor('account-B'));
  client.stop();
});

it('blocks requests until the latest credential transition finishes', async () => {
  const boundary = createSessionBoundary();
  const network = jest.fn(
    () =>
      new Observable<{ data: ReturnType<typeof dataFor> }>((observer) => {
        observer.next({ data: dataFor('account-B') });
        observer.complete();
      }),
  );
  const client = new ApolloClient({
    devtools: { enabled: false },
    cache: new InMemoryCache(),
    link: ApolloLink.from([boundary.link, new ApolloLink(network)]),
  });
  const old = boundary.begin();
  const current = boundary.begin();
  boundary.finish(old);
  await expect(client.query({ query: QUERY })).rejects.toThrow('Phiên đăng nhập đã thay đổi');
  expect(network).not.toHaveBeenCalled();
  boundary.finish(current);
  expect((await client.query({ query: QUERY })).data).toEqual(dataFor('account-B'));
  client.stop();
});
