interface EndpointOptions {
  platform: string;
  isPhysicalDevice: boolean;
  customUri?: string;
  metroHostUri?: string;
  browserHostname?: string;
}

const isLoopback = (host: string) => ['localhost', '127.0.0.1', '[::1]', '::1'].includes(host);

export function resolveGraphQLEndpoint(options: EndpointOptions): string {
  const custom = options.customUri?.trim();
  const url = new URL(custom || 'http://localhost:3000/graphql');
  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('Địa chỉ máy chủ GraphQL phải sử dụng HTTP hoặc HTTPS.');
  }
  if (options.platform === 'web') {
    if (!custom && options.browserHostname) url.hostname = options.browserHostname;
    return url.toString();
  }
  if (!isLoopback(url.hostname)) return url.toString();
  if (options.platform === 'android' && !options.isPhysicalDevice) {
    url.hostname = '10.0.2.2';
    return url.toString();
  }
  if (options.metroHostUri) {
    const metro = new URL(
      options.metroHostUri.includes('://')
        ? options.metroHostUri
        : `http://${options.metroHostUri}`,
    );
    if (!isLoopback(metro.hostname) && metro.hostname !== '0.0.0.0') {
      url.hostname = metro.hostname;
      return url.toString();
    }
  }
  if (options.isPhysicalDevice) {
    throw new Error(
      'Vui lòng cấu hình EXPO_PUBLIC_GRAPHQL_ENDPOINT bằng địa chỉ IP LAN của máy chạy backend.',
    );
  }
  return url.toString();
}
