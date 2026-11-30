# Android APK for device testing

Create the GitHub Actions environment android-test. Set EXPO_PUBLIC_GRAPHQL_ENDPOINT to the deployed HTTPS GraphQL endpoint. Set EXPO_PUBLIC_GOOGLE_CLIENT_ID and EXPO_PUBLIC_GOONG_MAPTILES_KEY for native sign-in and maps. Use the checked-in Android Firebase app configuration with package com.routeshare.app.

Store ANDROID_KEYSTORE_BASE64, ANDROID_KEYSTORE_PASSWORD, ANDROID_KEY_ALIAS and ANDROID_KEY_PASSWORD as environment secrets. Keep the same test signing key for updates. Register its SHA-1 with the Android OAuth client and verify Firebase push on a physical device. An older app signed with a different key must be uninstalled before installing this test APK.

Pushes to main trigger Build Android APK. Run it manually on main when a rebuild is needed. The workflow checks signing credentials before Expo prebuild, enables the Gradle build cache, then signs and verifies the APK. The test APK targets `arm64-v8a` Samsung phones. Download the APK from the run's Artifacts. The workflow run number determines versionCode for newly triggered builds.

Set the environment variable `APK_SMTP_HOST` and environment secrets `APK_SMTP_USERNAME` and `APK_SMTP_PASSWORD` in android-test. Use an SMTP account that supports TLS on port 465 and can send from its login address. The notification job runs after a successful upload and emails the artifact link to the configured recipients. Recipients sign in to GitHub with repository access and extract the APK from the downloaded ZIP. If notification fails, the uploaded artifact remains available.
