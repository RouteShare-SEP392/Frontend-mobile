# Android APK for device testing

Create the GitHub Actions environment android-test. Set EXPO_PUBLIC_GRAPHQL_ENDPOINT to the deployed HTTPS GraphQL endpoint. Set EXPO_PUBLIC_GOOGLE_CLIENT_ID and EXPO_PUBLIC_GOONG_MAPTILES_KEY for native sign-in and maps. Use the checked-in Android Firebase app configuration with package com.routeshare.app.

Store ANDROID_KEYSTORE_BASE64, ANDROID_KEYSTORE_PASSWORD, ANDROID_KEY_ALIAS and ANDROID_KEY_PASSWORD as environment secrets. Keep the same test signing key for updates. Register its SHA-1 with the Android OAuth client and verify Firebase push on a physical device. An older app signed with a different key must be uninstalled before installing this test APK.

Run Build Android APK on main and download the APK artifact from the run. The workflow generates Android sources using Expo prebuild, bundles the HTTPS API endpoint, signs and verifies the APK. The workflow run number determines versionCode for newly triggered builds.
