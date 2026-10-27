# Publishing suspension implementation plan

> Execute inline using superpowers:executing-plans. No commits or subagents are authorized.

**Goal:** Block suspended drivers before publishing and retain safe, accurate submission feedback.
**Architecture:** Reuse the owner-authorized driver profile and existing Apollo queries; retain backend authorization. Keep wizard state mounted behind an eligibility gate.
**Tech Stack:** Expo, React Native, TypeScript, Apollo, NestJS, Jest.
**Spec:** ../specs/2026-10-24-publish-suspension-design.md

## Constraints and review focus

Preserve unrelated active-trip changes and existing draft state. No dependencies, database access, server restarts or penalty changes. Verify stale approval, profile refresh failure, expired suspension, unsafe error text, and invalid baseline recovery.

## Task 1: Eligibility gate

- [x] Add screen/hook regressions for blocked, loading, failed, null and expired profile state and refresh.
- [x] Run focused Jest tests and confirm missing behavior fails.
- [x] Add `suspendedUntil` to driver query/type; refresh eligibility on focus/foreground and at deadline; render a gate with Vietnam deadline and retry without unmounting wizard state.
- [x] Re-run focused tests.

## Task 2: Submission errors

- [x] Add regressions asserting known suspension errors are shown and route/draft retained; unknown errors masked; invalid baseline returns to step 2.
- [x] Run tests and confirm new assertions fail.
- [x] Add safe publish error classification; refresh profile on submission failure; invalidate route only for baseline rejection. Format backend suspension date in Vietnam timezone.
- [x] Run frontend regressions and backend guard tests, typecheck and focused lint.

## Task 3: Handoff

- [x] Update root and affected context/instruction documents with the confirmed contract.
- [x] Review diff for authorization, stale state, draft loss and unintended changes; record check results and native-device limitations.

## Execution record

- Worked inline in the existing feat/active-trip-operations checkouts, preserving unrelated changes. No commits, database writes or server restarts.
- Red phase reproduced generic submission text, discarded geometry, missing eligibility hook and incorrect locked-transaction suspension text.
- Ruling: include a shared backend suspension-message helper and distinguish suspension under the existing profile lock; otherwise a restriction applied during routing would still report missing approval.
- Ruling: keep a timestamped check state so even unchanged Apollo data triggers a render after deadline refresh. Ignore outdated async checks after a newer failure or blur.
- Green verification: 6 frontend suites / 33 tests; 2 backend suites / 15 tests, also run with TZ=UTC. Frontend and backend TypeScript checks passed. Focused frontend ESLint passed without warnings. Git diff whitespace checks passed.
- Review: authorization remains in the existing owner-scoped queries, guard and transaction lock; unknown error text stays masked; unrelated errors preserve the wizard draft. No unresolved Critical/Important findings in the changed scope.
- Native Android interaction was not exercised; no device session was started.
- Jest caches were placed under ignored node_modules/.cache directories after the sandbox temporary cache rejected atomic writes.