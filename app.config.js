/** @type {import('expo/config').ExpoConfig} */
module.exports = {
  expo: {
    name: 'RouteShare',
    slug: 'routeshare-mobile',
    scheme: 'routeshare',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'light',
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'com.routeshare.app',
    },
    android: {
      package: 'com.routeshare.app',
      ...(process.env.ANDROID_VERSION_CODE
        ? { versionCode: Number(process.env.ANDROID_VERSION_CODE) }
        : {}),
      googleServicesFile: './google-services.json',
      adaptiveIcon: {
        backgroundColor: '#0F9D76',
        foregroundImage: './assets/android-icon-foreground.png',
        backgroundImage: './assets/android-icon-background.png',
        monochromeImage: './assets/android-icon-monochrome.png',
      },
      predictiveBackGestureEnabled: false,
    },
    web: {
      favicon: './assets/favicon.png',
      bundler: 'metro',
    },
    newArchEnabled: true,
    plugins: [
      './plugins/with-work-manager-proguard',
      'expo-asset',
      'expo-router',
      'expo-splash-screen',
      'expo-status-bar',
      'expo-secure-store',
      '@maplibre/maplibre-react-native',
      '@react-native-community/datetimepicker',
      [
        'expo-notifications',
        {
          icon: './assets/notification-icon.png',
          color: '#0F9D76',
        },
      ],
      [
        'expo-location',
        {
          locationAlwaysAndWhenInUsePermission:
            'Allow RouteShare to use your location for finding nearby carpool trips.',
        },
      ],
      'expo-web-browser',
      'react-native-maps',
    ],
  },
};
