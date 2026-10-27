# Active-trip polling implementation plan

> Execute inline; preserve unrelated work. No commit/push authorization.

**Goal:** No periodic discovery requests when the current user's active-trip list is empty; stop tracking revoked/ended passenger trips.
**Approved design:** Home fetches once on focus/foreground, polls every 15 seconds only with owner-matched active trips, and refreshes on related foreground push. Skipped/offscreen queries must not be revived by push. Starting a trip opens its active screen; returning Home fetches once. Push loss is recovered on focus/foreground or explicit refresh, not an empty-list timer. Active-detail polls only after an authorized view succeeds and stops when access is lost. Reuse Apollo and foreground notifications; no WebSocket or backend policy change.
**Architecture:** Extract Home query lifecycle into `use-active-trips-home.ts`, preserve its card UI. Gate query execution by focus/foreground and timer by actual authorized data. Keep the existing detail timer frequency but remove redundant initial refetches. Extend the existing push query filter to active trip queries only for booking/trip notifications.
**Tech stack:** Expo, React Native, Apollo Client, Jest/RNTL.

- [x] Add regression tests: empty list has no timer, nonempty list polls then stops on empty, background/blur stop requests, tracking stops on lost access, relevant push updates active queries only.
- [x] Run focused tests red, implement lifecycle/push changes, rerun green.
- [x] Update master contexts and concise instructions with the approved discovery policy.
- [x] Run mobile typecheck, focused ESLint and diff checks. Do not touch live trip records or restart servers.

Verification: 10 tests passed across active-trip discovery, tracking and foreground-push suites. Mobile TypeScript passed; focused ESLint passed. Tests cover empty/foreign-account lists, active-to-empty transitions, background/blur, access-loss GPS/timer cleanup and real Apollo standby exclusion on push. No live emulator workflow, backend restart diagnosis or rating mutation verification was performed. No backend logic, live records, servers or commit state changed.
