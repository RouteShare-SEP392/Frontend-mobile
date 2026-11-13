import React from 'react';
import { Redirect, Stack } from 'expo-router';

/**
 * Dev-only UI prototype (mock data). Release builds redirect away so the
 * illustrative data never reaches real users (see AGENTS.md working agreement).
 */
export default function PrototypeLayout() {
  if (!__DEV__) return <Redirect href="/" />;
  return <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }} />;
}
