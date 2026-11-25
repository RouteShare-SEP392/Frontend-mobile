import { ApolloClient, ApolloLink, gql, InMemoryCache } from '@apollo/client';
import { ServerError } from '@apollo/client/errors';
import { defer, of, throwError } from 'rxjs';
import { createSessionBoundary } from '@/graphql/session-boundary';
import { tabGatewayRetryLink } from '@/graphql/tab-gateway-retry';

const query = gql`
  query MyChatInbox {
    myChatInbox {
      id
    }
  }
`;
const mutation = gql`
  mutation MyChatInbox {
    sendMessage {
      id
    }
  }
`;
const inbox = { myChatInbox: [] };
const gateway = (status: number) =>
  new ServerError('HTTP failure', {
    response: new Response(null, { status }),
    bodyText: '',
  });

function setup(status: number, failures: number) {
  const boundary = createSessionBoundary();
  let calls = 0;
  const fetch = jest.fn(() =>
    ++calls <= failures ? throwError(() => gateway(status)) : of({ data: inbox }),
  );
  const client = new ApolloClient({
    devtools: { enabled: false },
    cache: new InMemoryCache(),
    link: ApolloLink.from([boundary.link, tabGatewayRetryLink, new ApolloLink(() => defer(fetch))]),
  });
  return { client, fetch, boundary };
}

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

it('recovers a read from a transient 502', async () => {
  const { client, fetch } = setup(502, 1);
  const request = client.query({ query });
  await jest.advanceTimersByTimeAsync(1000);
  expect((await request).data).toEqual(inbox);
  expect(fetch).toHaveBeenCalledTimes(2);
  client.stop();
});

it('propagates a persistent failure after just one retry', async () => {
  const { client, fetch } = setup(502, 5);
  const result = expect(client.query({ query })).rejects.toMatchObject({ statusCode: 502 });
  await jest.advanceTimersByTimeAsync(2000);
  await result;
  expect(fetch).toHaveBeenCalledTimes(2);
  client.stop();
});

it('does not retry a write or an authorization error', async () => {
  const write = setup(502, 1);
  await expect(write.client.mutate({ mutation })).rejects.toMatchObject({ statusCode: 502 });
  expect(write.fetch).toHaveBeenCalledTimes(1);
  write.client.stop();

  const read = setup(403, 1);
  await expect(read.client.query({ query })).rejects.toMatchObject({ statusCode: 403 });
  expect(read.fetch).toHaveBeenCalledTimes(1);
  read.client.stop();
});

it('cancels a scheduled retry when the login session changes', async () => {
  const { client, fetch, boundary } = setup(502, 1);
  const result = expect(client.query({ query })).rejects.toThrow('Phiên đăng nhập đã thay đổi');
  await jest.advanceTimersByTimeAsync(0);
  boundary.finish(boundary.begin());
  await result;
  await jest.advanceTimersByTimeAsync(1000);
  expect(fetch).toHaveBeenCalledTimes(1);
  client.stop();
});
