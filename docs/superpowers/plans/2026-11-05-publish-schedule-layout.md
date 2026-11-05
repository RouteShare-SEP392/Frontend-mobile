# Compact driver schedule layout

Approved design: unify step-2/step-5/timeline route markers in a shared UI component, use driver-specific endpoint labels without changing passenger labels, combine recurring time/weekday/date preview into one card, show dates as intrinsic-width chips without repeating the shared time, and keep a readable information notice. Preserve date generation, validation, route requests, draft and batch confirmation.

1. Add focused regression for driver/passenger field semantics.
2. Move the marker to common UI; update consumers and driver route rail.
3. Compact the recurring time picker; combine schedule controls and dates; retain accessible touch areas and natural text wrapping.
4. Verify focused publishing tests, TypeScript and changed-file lint. No native acceptance or commit/push.

## Verification

Six focused suites pass (22 tests), including driver/passenger labels, date-picker mode separation, date generation, weekday values and existing submission/timeline behavior. Native rendering and large-font layout still require device verification. No backend or database changes; no commit/push.
