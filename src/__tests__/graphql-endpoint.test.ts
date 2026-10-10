import { resolveGraphQLEndpoint } from '../config/graphql-endpoint';

describe('GraphQL endpoint on native devices', () => {
  it.each(['localhost', '127.0.0.1', '[::1]'])(
    'maps %s to Android emulator host and preserves port/path',
    (host) => {
      expect(
        resolveGraphQLEndpoint({
          platform: 'android',
          isPhysicalDevice: false,
          customUri: `http://${host}:4000/api/graphql`,
        }),
      ).toBe('http://10.0.2.2:4000/api/graphql');
    },
  );
  it('maps default endpoint for Android emulator', () => {
    expect(
      resolveGraphQLEndpoint({
        platform: 'android',
        isPhysicalDevice: false,
        metroHostUri: 'localhost:8081',
      }),
    ).toBe('http://10.0.2.2:3000/graphql');
  });
  it('uses Metro LAN IP on physical phone', () => {
    expect(
      resolveGraphQLEndpoint({
        platform: 'android',
        isPhysicalDevice: true,
        metroHostUri: '192.168.1.20:8081',
      }),
    ).toBe('http://192.168.1.20:3000/graphql');
  });
  it('preserves explicit deployed endpoint on all platforms', () => {
    for (const platform of ['android', 'ios', 'web'])
      expect(
        resolveGraphQLEndpoint({
          platform,
          isPhysicalDevice: true,
          customUri: 'https://api.example.com/graphql',
        }),
      ).toBe('https://api.example.com/graphql');
  });
  it('fails clearly when physical device has no reachable configured host', () => {
    expect(() =>
      resolveGraphQLEndpoint({
        platform: 'android',
        isPhysicalDevice: true,
        metroHostUri: 'localhost:8081',
      }),
    ).toThrow('IP LAN');
  });
  it('keeps localhost for iOS simulator and web', () => {
    for (const platform of ['ios', 'web'])
      expect(resolveGraphQLEndpoint({ platform, isPhysicalDevice: false })).toBe(
        'http://localhost:3000/graphql',
      );
  });
});
