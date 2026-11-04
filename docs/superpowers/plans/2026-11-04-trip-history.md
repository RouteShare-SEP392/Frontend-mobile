# Trip history implementation plan

**Goal:** replace sample fare surfaces with authorized persisted amounts and compact historical details.

**Spec:** ../specs/2026-11-04-trip-history-design.md

**Architecture:** reuse Apollo booking/trip/driver queries and existing receipt/review controls. Keep presentation-only helpers separate from financial calculation.

- [x] Replace mock fare models/components/tests with real booking and driver summaries; validate null/zero/finalized/receipt cases.
- [x] Present completed bookings with amount first, expandable actual/planned timeline, saved-map context and signed driver/vehicle media. Keep review eligibility and terminal reasons.
- [x] Compact historical driver passenger rows and show persisted financial totals without default-zero fallbacks; retain pagination and receipt actions.
- [x] Redirect legacy fare links into canonical detail screens; remove unused sample money and formulas.
- [x] Update durable root/mobile instructions and master context, run focused Jest, TypeScript and lint, inspect diff. Commit documentation separately from the feature; do not push or touch unrelated backend work.

Validation: seven focused suites (22 unique tests) passed across the final runs; TypeScript and changed-file ESLint passed. Native visual/two-device acceptance remains pending. Receipt confirmation remains backend-authorized; no migration or backend changes are included.
