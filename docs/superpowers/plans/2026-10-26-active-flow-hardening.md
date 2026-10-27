# Active flow hardening implementation plan

Approved scope: fix the five reviewed active-flow defects without changing business rules. Work inline; commit each verified feature group; do not push.

1. Geometry/ETA (Backend): add red regressions for bent-route and off-centre planar fractions, unresolved rests/pickup waits behind GPS. Match PostGIS geometry fractions exactly; keep unresolved milestones in ETA. Run route, ETA, action-policy tests and typecheck. Commit with the server context update.
2. Recovery/completion (Mobile): add red tests for bounded transient-network retries versus terminal access revocation and delayed completion after child unmount. Preserve only own tracking configuration through transient failures, hide unreliable server views, and keep terminal access revoked. Own completion in a screen hook and reconcile uncertain responses against trip detail. Run focused lifecycle tests, typecheck/lint; commit independently.
3. Review invitations (Mobile): turn the one-shot invitation read into a foreground/focus-owned Apollo query, refresh it on relevant push, and keep an already open draft stable during refresh. No invitation polling or waking standby queries. Add regression coverage, update contexts, verify and commit.

Native two-emulator acceptance, production enablement, DB writes/migrations, push and merge are outside this execution.

Verification: 17 backend tests across four geometry/ETA/action/query suites and 18 mobile tests across six recovery/completion/invitation/discovery suites passed. BE/FE TypeScript and focused mobile ESLint passed. Added coverage for a 312 m fraction mismatch, unfinished rest/pickup waits and passenger visibility, transient versus terminal query failures, retained offline owner codes, delayed/uncertain completion and live invitation draft preservation. No remote database, migration or native acceptance was run. Commits are authorized; push remains unrequested.
