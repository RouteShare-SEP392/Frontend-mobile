# Publishing suspension modal implementation plan

Execute inline using superpowers:executing-plans; preserve unrelated work and do not commit.

**Goal:** Show suspension over the publishing page, acknowledge to Home without requests, and bound eligibility refreshes.
**Spec:** ../specs/2026-10-25-publish-suspension-modal-design.md
**Architecture:** Keep the wizard hook mounted, render its current step behind an inaccessible interaction-blocked native modal, and coordinate eligibility requests in the existing hook.
**Tech stack:** React Native, Expo Router, Apollo, Jest, TypeScript.

- [x] Update regression tests for acknowledgment, blocked background, Android back, cooldown, in-flight coalescing and expiry; verify failures.
- [x] Add suspension modal with Vietnam deadline without seconds. Keep loading/network failure separate and show retry cooldown.
- [x] Render the existing wizard behind the modal without enabling any underlying controls.
- [x] Coalesce eligibility checks, enforce 30-second cooldown on focus/foreground/retry and bypass at expiry or authoritative submission rejection.
- [x] Update confirmed master-context and brief instruction contracts, replacing the previous suspension retry behavior.
- [x] Run focused tests, typecheck, lint and inspect the diff for draft loss, authorization bypass and unintended changes.

Review focus: a background press must not submit; acknowledgement/back must not refetch; expiry must fail closed on network errors; retry must not start overlapping requests; switching tabs must not hide a pending request or reset the draft.

## Verification and review

- Red regressions reproduced missing modal/Home action, duplicate in-flight requests, absent cooldown and premature expiry authorization.
- Green: 7 focused frontend suites, 38 tests. TypeScript and focused ESLint passed; changed tracked files passed whitespace checks.
- Extracted the existing wizard page without changing its step routing. The suspension overlay blocks pointer interaction and accessibility; the modal is visible only on the focused tab, so Home is not covered after navigation.
- Request coordination shares the in-flight promise, bounds ordinary checks to 30 seconds and waits for foreground at expiry. Failed checks retain the last successfully verified timestamp. A submission rejection may bypass cooldown because it provides new server evidence.
- Updated root/frontend/backend context and concise instruction contracts to supersede the former suspension retry page. Backend enforcement and penalty policy were not changed.
- Inline review found no unresolved Critical/Important findings in the changed scope. Existing unpublished active-trip work was preserved. No database access, commits, server restarts or native device runs.
## Delivery authorization and checks (25/10/2026)

User authorized committing and pushing all current features, superseding the earlier no-commit implementation constraint. Full mobile suite: 62 suites / 225 tests passed. Backend unit suite: 58 suites / 327 tests passed (database integration excluded). Both typechecks and focused mobile lint passed. Backend must precede mobile when integrating active-trip functionality; production start remains blocked and the application database was not migrated.
