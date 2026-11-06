# Recurring schedule at step 2

Approved: single publication selects date/time; recurring selects shared time and weekdays at step 2 with concrete next-seven-day preview and no date picker. Step 5 reviews the schedule with an edit action back to step 2. Preserve draft, saved-route reuse, rest offsets and authoritative server batch confirmation.

1. Adapt departure fields for recurring time-only input; move weekday/date-preview editing to location step.
2. Replace step-5 selector with schedule summary and edit link. Preserve all submission gates.
3. Verify date-picker separation and read-only confirmation with focused regression checks, TypeScript and lint. No commit/push.

## Verification

Four focused suites pass (20 tests), covering recurring time-only controls, read-only final review/edit navigation, calendar dates, submission and route invalidation. Device verification remains outstanding.
