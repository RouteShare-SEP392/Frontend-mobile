# Compact publication confirmation

> Execute inline using superpowers:executing-plans. Approved design: compact confirmation, one-row weekdays, expandable secondary fields and a persistent continuation action. Preserve other pending work; do not commit/push.

## Design

Replace the large cards/banner with route/time/seats summary, a Monday-first seven-day strip that preserves Sunday=0 and scrolls only on very narrow screens, compact approval controls, collapsible notes and itinerary. Extract a shared validated submit footer and place it outside the wizard ScrollView above the tab bar; standalone schedule rendering retains the same submit control for existing consumers/tests. Keep current price display, frozen editing fields, existing server API and explicit seven-day preview/confirmation. Use native styles consistently with the publication components.

## Tasks

- [x] Preserve weekday values while changing the visual order/row layout, with focused regression coverage.
- [x] Implement summary, compact options and shared sticky footer; preserve validation/error display for all modes.
- [x] Run relevant publishing/recurring tests, TypeScript and lint; report native-device verification separately.

## Verification

TypeScript, changed-file ESLint and git diff --check pass. Four focused publishing suites pass (20 tests), including weekday numeric mapping and existing submission gates. Native layout has not been verified on a device.
