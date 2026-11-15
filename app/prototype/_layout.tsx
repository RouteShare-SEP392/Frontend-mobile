import React from 'react';
import { Redirect, Stack } from 'expo-router';

/**
 * Keep the catalog under any deep-linked screen so a direct URL such as
 * /prototype/wallet resolves inside this stack and Back returns to the list.
 */
export const unstable_settings = { initialRouteName: 'index' };

/**
 * Dev-only UI prototype (mock data). Release builds redirect away so the
 * illustrative data never reaches real users (see AGENTS.md working agreement).
 */
export default function PrototypeLayout() {
  if (!__DEV__) return <Redirect href="/" />;
  return <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }} />;
}
