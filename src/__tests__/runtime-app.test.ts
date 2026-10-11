import { isExpoGo } from '../utils/runtime-app';
const mockConstants = {
  executionEnvironment: undefined as string | undefined,
  appOwnership: null as string | null,
};
jest.mock('expo-constants', () => ({
  __esModule: true,
  default: {
    get executionEnvironment() {
      return mockConstants.executionEnvironment;
    },
    get appOwnership() {
      return mockConstants.appOwnership;
    },
  },
}));
afterEach(() => {
  mockConstants.executionEnvironment = undefined;
  mockConstants.appOwnership = null;
});
it('detects modern Expo Go even when deprecated ownership is null', () => {
  mockConstants.executionEnvironment = 'storeClient';
  expect(isExpoGo()).toBe(true);
});
it('uses modern environment over legacy ownership in a development build', () => {
  mockConstants.executionEnvironment = 'bare';
  mockConstants.appOwnership = 'expo';
  expect(isExpoGo()).toBe(false);
});
it('supports legacy Expo Go metadata', () => {
  mockConstants.appOwnership = 'expo';
  expect(isExpoGo()).toBe(true);
});
it('does not treat standalone as Expo Go', () => {
  mockConstants.executionEnvironment = 'standalone';
  expect(isExpoGo()).toBe(false);
});
