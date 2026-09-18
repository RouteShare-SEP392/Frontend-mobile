const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// Expo Router's require.context sweeps every file under app/ to detect
// routes, including test files colocated next to the screens they test.
// Keep those out of the app bundle — they pull in Node-only APIs (e.g.
// @testing-library/react-native's logger) that don't exist at runtime.
// Expo's default blockList already excludes __tests__/ folders; extend it
// (don't replace it) to also exclude *.test.* / *.spec.* filenames.
const defaultBlockList = Array.isArray(config.resolver.blockList)
  ? config.resolver.blockList
  : [config.resolver.blockList].filter(Boolean);
config.resolver.blockList = [...defaultBlockList, /\.test\.[jt]sx?$/, /\.spec\.[jt]sx?$/];

module.exports = withNativeWind(config, { input: './global.css' });
