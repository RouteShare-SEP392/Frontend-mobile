# Recurring date preview

Approved: tomorrow through Vietnam today+7 only. Show today independently of selected weekdays, concrete date range and provisional dates/times in step 5. CTA checks N provisional trips; server preview remains authoritative. No automatic publication or today inclusion.

1. Add a pure Vietnam calendar helper with midnight/year-boundary and selection tests.
2. Display compact concrete dates and today marker; preserve weekday values and distinguish selected/Today states.
3. Validate recurring templates against first future selected occurrence and rebase selected rest departures by the same offset when saving. Keep single/edit validation and server checks. Regression: past-today template time succeeds but same single trip fails.
4. Run focused calendar/publishing tests, TypeScript and changed-file lint. No commit/push or native acceptance claim.

## Verification

Implemented inline. Five focused suites pass (25 tests), including the recurring template time regression and single-trip validation. TypeScript, changed-file ESLint and diff whitespace checks pass. No native-device or real API publication was performed. No backend code/database changes.
