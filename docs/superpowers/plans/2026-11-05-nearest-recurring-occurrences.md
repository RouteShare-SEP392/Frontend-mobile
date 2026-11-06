# Nearest recurring occurrences

Approved: one occurrence per selected weekday; today qualifies only at or beyond the configured departure lead. Otherwise select that weekday next week. Never move conflicts forward. Preserve version/idempotency, rest offsets and atomic batch submission. BE owns policy. FE previews the same dates and removes tomorrow-only labels.

1. Test same-day future/past, configurable threshold equality, Vietnam midnight/year boundary and no duplicate weekdays.
2. Update BE calendar and all save/update/preview/publish callers using one policy snapshot.
3. Update FE calendar, initial template departure and both preview surfaces; rewrite durable docs.
4. Run focused FE/BE tests and TypeScript/lint without database access. No commit/push authorized for this change.

## Verification

BE calendar/service tests: 9 passed, including stale-today preview rejection without writes. FE calendar/publishing tests: 19 passed; inline confirmation regression also passed in the earlier focused run. TypeScript checks passed for FE/BE; FE changed-file ESLint passed. Backend local ESLint/Prettier packages are unavailable; formatting used the installed FE formatter. No live database/native-device acceptance performed.
